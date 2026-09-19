import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useEmployee } from './EmployeeContext';
import { LearningEntry } from '../types/employee';
import {
  CourseKnowledgeGraph,
  InterviewConfig,
  InterviewSession,
  SkillValidationReport,
  EvidenceTimelineEntry,
  CourseValidationStatus,
} from '../types/validation';
import {
  orchestrator,
  defaultCourseAnalyzer,
  defaultEvidenceSynthesizer,
  PREDEFINED_COURSE_KNOWLEDGES,
} from '../services/validation';

export const DEMO_JAVA_COURSE: LearningEntry = {
  id: 'demo-java-fund',
  courseName: 'Java Fundamentals',
  provider: 'Oracle University / Enterprise Academy',
  topicsCovered: [
    'Object-Oriented Programming (Classes, Objects, Encapsulation, Inheritance)',
    'Java Collections Framework (List, Set, Map)',
  ],
  completionDate: '2023-10',
};

const STORAGE_KEY_TIMELINE = 'talent_discovery_validation_timeline_v2';

interface ValidationContextType {
  availableCourses: LearningEntry[];
  activeSession: InterviewSession | null;
  interruptedSession: InterviewSession | null;
  allSessions: InterviewSession[];
  isProcessing: boolean;
  agentActivity: string;
  isScopeModalOpen: boolean;
  selectedCourseForPreview: LearningEntry | null;
  courseScopeKnowledge: CourseKnowledgeGraph | null;
  isSetupModalOpen: boolean;
  selectedCourseForSetup: LearningEntry | null;
  evidenceTimeline: EvidenceTimelineEntry[];
  selectedTimelineSkill: string;
  
  // Actions
  setSelectedTimelineSkill: (skill: string) => void;
  openCourseScope: (course: LearningEntry) => Promise<void>;
  closeCourseScope: () => void;
  openSetup: (course: LearningEntry) => void;
  closeSetup: () => void;
  startInterview: (course: LearningEntry, config: InterviewConfig) => Promise<void>;
  submitAnswer: (answerText: string) => Promise<void>;
  skipQuestion: () => Promise<void>;
  endInterviewEarly: () => Promise<void>;
  resumeSession: (session?: InterviewSession) => void;
  dismissInterruptedSession: () => void;
  validateAgain: (course: LearningEntry) => void;
  loadDemoCourse: () => void;
  getCourseValidationStatus: (courseId: string) => CourseValidationStatus;
  getCourseSessionHistory: (courseId: string) => InterviewSession[];
}

const ValidationContext = createContext<ValidationContextType | undefined>(undefined);

export function ValidationProvider({ children }: { children: ReactNode }) {
  const { profile, skillsResult, updateSkillsResult, navigate, showNotification } = useEmployee();

  const [allSessions, setAllSessions] = useState<InterviewSession[]>(() => {
    return orchestrator.getAllSessions();
  });

  const [activeSession, setActiveSession] = useState<InterviewSession | null>(() => {
    const activeId = orchestrator.getActiveSessionId();
    if (activeId) {
      return orchestrator.getSessionById(activeId);
    }
    return null;
  });

  const [interruptedSession, setInterruptedSession] = useState<InterviewSession | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [agentActivity, setAgentActivity] = useState('');

  // Course scope modal state
  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [selectedCourseForPreview, setSelectedCourseForPreview] = useState<LearningEntry | null>(null);
  const [courseScopeKnowledge, setCourseScopeKnowledge] = useState<CourseKnowledgeGraph | null>(null);

  // Setup modal state
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [selectedCourseForSetup, setSelectedCourseForSetup] = useState<LearningEntry | null>(null);

  // Timeline state - strictly initialized empty for production cleanliness
  const [selectedTimelineSkill, setSelectedTimelineSkill] = useState<string>('');
  const [evidenceTimeline, setEvidenceTimeline] = useState<EvidenceTimelineEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TIMELINE);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  });

  // Save timeline to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TIMELINE, JSON.stringify(evidenceTimeline));
    } catch {
      // ignore
    }
  }, [evidenceTimeline]);

  // Check for interrupted session on mount or when route changes
  useEffect(() => {
    const sessions = orchestrator.getAllSessions();
    setAllSessions(sessions);

    const inProgress = sessions.find((s) => s.status === 'in_progress');
    if (inProgress && (!activeSession || activeSession.sessionId !== inProgress.sessionId)) {
      setInterruptedSession(inProgress);
    } else {
      setInterruptedSession(null);
    }
  }, [activeSession]);

  // Strictly use user's recorded learning courses
  const availableCourses: LearningEntry[] = React.useMemo(() => {
    return profile.learning || [];
  }, [profile.learning]);

  const loadDemoCourse = () => {
    // No-op for production clean state
  };

  const openCourseScope = async (course: LearningEntry) => {
    setSelectedCourseForPreview(course);
    setIsScopeModalOpen(true);
    setAgentActivity('Agent 1: Course Analyzer inspecting course boundaries...');
    try {
      const knowledge = await defaultCourseAnalyzer.analyzeCourse(course);
      setCourseScopeKnowledge(knowledge);
    } catch (err) {
      console.error(err);
    } finally {
      setAgentActivity('');
    }
  };

  const closeCourseScope = () => {
    setIsScopeModalOpen(false);
    setSelectedCourseForPreview(null);
    setCourseScopeKnowledge(null);
  };

  const openSetup = (course: LearningEntry) => {
    setSelectedCourseForSetup(course);
    setIsSetupModalOpen(true);
  };

  const closeSetup = () => {
    setIsSetupModalOpen(false);
    setSelectedCourseForSetup(null);
  };

  // Start a new interview session
  const startInterview = async (course: LearningEntry, config: InterviewConfig) => {
    setIsProcessing(true);
    setAgentActivity('Agent 1 & Agent 2 initializing Course Knowledge Graph & Adaptive Interview Plan...');
    try {
      const session = await orchestrator.startSession(course, config);
      setActiveSession(session);
      setInterruptedSession(null);
      setAllSessions(orchestrator.getAllSessions());
      closeSetup();
      closeCourseScope();
      navigate('/employee/interview');
      showNotification(`Interview Room ready for [${course.courseName}]. Good luck!`, 'info');
    } catch (err) {
      console.error(err);
      showNotification('Failed to initialize interview session. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
      setAgentActivity('');
    }
  };

  // Submit answer
  const submitAnswer = async (answerText: string) => {
    if (!activeSession) return;
    setIsProcessing(true);
    setAgentActivity('Agent 4: Evaluating response against course syllabus...');

    try {
      // Small visual transition step
      setTimeout(() => {
        setAgentActivity('Agent 5 & Agent 2: Synthesizing evidence & determining adaptive branch...');
      }, 350);

      const result = await orchestrator.submitAnswer(activeSession.sessionId, answerText);
      setActiveSession(result.session);
      setAllSessions(orchestrator.getAllSessions());

      if (result.completed && result.report) {
        // Integrate into skill profile!
        handleInterviewCompletion(result.session, result.report);
      } else {
        showNotification(
          result.session.questionsAsked[result.session.questionsAsked.length - 1].isFollowUp
            ? 'AI Interviewer adapted the next question based on your previous answer.'
            : 'Response evaluated. Progressing to next syllabus concept.',
          'info'
        );
      }
    } catch (err) {
      console.error(err);
      showNotification('Error evaluating response. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
      setAgentActivity('');
    }
  };

  // Skip question
  const skipQuestion = async () => {
    if (!activeSession) return;
    setIsProcessing(true);
    setAgentActivity('Agent 2: Planning next concept following skipped question...');
    try {
      const updatedSession = await orchestrator.skipQuestion(activeSession.sessionId);
      setActiveSession(updatedSession);
      setAllSessions(orchestrator.getAllSessions());
      showNotification('Question skipped. Concept noted as unassessed.', 'info');
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
      setAgentActivity('');
    }
  };

  // End interview early
  const endInterviewEarly = async () => {
    if (!activeSession) return;
    setIsProcessing(true);
    setAgentActivity('Agent 5: Synthesizing validation evidence and closing session...');
    try {
      const result = await orchestrator.endInterviewEarly(activeSession.sessionId);
      setActiveSession(result.session);
      setAllSessions(orchestrator.getAllSessions());
      handleInterviewCompletion(result.session, result.report);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
      setAgentActivity('');
    }
  };

  // Handle completion
  const handleInterviewCompletion = (session: InterviewSession, report: SkillValidationReport) => {
    // 1. Update Employee Skills Profile
    const { updatedResult, targetSkillName } = defaultEvidenceSynthesizer.generateSkillProfileUpdate(
      report,
      skillsResult
    );
    updateSkillsResult(updatedResult);

    // 2. Generate timeline entries
    const newTimelineEntries = defaultEvidenceSynthesizer.generateTimelineEntries(session, report);
    setEvidenceTimeline((prev) => {
      const filtered = prev.filter((p) => p.sessionId !== session.sessionId);
      return [...filtered, ...newTimelineEntries];
    });

    setSelectedTimelineSkill(targetSkillName);
    showNotification(
      `AI Skill Validation complete! Verified ${report.demonstratedConcepts.length} concepts in [${targetSkillName}]. Dynamic Skill Profile updated.`,
      'success'
    );
  };

  // Resume interrupted session
  const resumeSession = (sessionToResume?: InterviewSession) => {
    const session = sessionToResume || interruptedSession;
    if (!session) return;
    setActiveSession(session);
    setInterruptedSession(null);
    navigate('/employee/interview');
    showNotification(`Resumed interview session for [${session.courseName}] at Question #${session.questionNumber}.`, 'info');
  };

  const dismissInterruptedSession = () => {
    setInterruptedSession(null);
  };

  const validateAgain = (course: LearningEntry) => {
    openSetup(course);
  };

  const getCourseSessionHistory = (courseId: string): InterviewSession[] => {
    return allSessions.filter((s) => s.courseId === courseId);
  };

  const getCourseValidationStatus = (courseId: string): CourseValidationStatus => {
    const history = getCourseSessionHistory(courseId);
    if (history.length === 0) return 'NOT_VALIDATED';

    const inProgress = history.find((s) => s.status === 'in_progress');
    if (inProgress) return 'IN_PROGRESS';

    const latestCompleted = history.find((s) => s.status === 'completed');
    if (latestCompleted && latestCompleted.validationReport) {
      const report = latestCompleted.validationReport;
      if (report.demonstratedConcepts.length >= 2) {
        return 'VALIDATED';
      }
      return 'NEEDS_MORE_EVIDENCE';
    }

    return 'NOT_VALIDATED';
  };

  return (
    <ValidationContext.Provider
      value={{
        availableCourses,
        activeSession,
        interruptedSession,
        allSessions,
        isProcessing,
        agentActivity,
        isScopeModalOpen,
        selectedCourseForPreview,
        courseScopeKnowledge,
        isSetupModalOpen,
        selectedCourseForSetup,
        evidenceTimeline,
        selectedTimelineSkill,
        setSelectedTimelineSkill,
        openCourseScope,
        closeCourseScope,
        openSetup,
        closeSetup,
        startInterview,
        submitAnswer,
        skipQuestion,
        endInterviewEarly,
        resumeSession,
        dismissInterruptedSession,
        validateAgain,
        loadDemoCourse,
        getCourseValidationStatus,
        getCourseSessionHistory,
      }}
    >
      {children}
    </ValidationContext.Provider>
  );
}

export function useValidation() {
  const context = useContext(ValidationContext);
  if (!context) {
    throw new Error('useValidation must be used within a ValidationProvider');
  }
  return context;
}
