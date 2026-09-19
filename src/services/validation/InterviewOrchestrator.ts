import { LearningEntry } from '../../types/employee';
import {
  InterviewConfig,
  InterviewSession,
  SkillValidationReport,
  OrchestratorDecision,
  ConceptEvidenceStatus,
} from '../../types/validation';
import { CourseAnalyzer, defaultCourseAnalyzer } from './CourseAnalyzer';
import { InterviewPlanner, defaultInterviewPlanner } from './InterviewPlanner';
import { InterviewAgent, defaultInterviewAgent } from './InterviewAgent';
import { AnswerEvaluator, defaultAnswerEvaluator } from './AnswerEvaluator';
import { EvidenceSynthesizer, defaultEvidenceSynthesizer } from './EvidenceSynthesizer';

const STORAGE_KEY_SESSIONS = 'talent_discovery_validation_sessions_v1';
const STORAGE_KEY_ACTIVE_ID = 'talent_discovery_validation_active_id_v1';

export class InterviewOrchestrator {
  private courseAnalyzer: CourseAnalyzer;
  private interviewPlanner: InterviewPlanner;
  private interviewAgent: InterviewAgent;
  private answerEvaluator: AnswerEvaluator;
  private evidenceSynthesizer: EvidenceSynthesizer;

  constructor(
    courseAnalyzer: CourseAnalyzer = defaultCourseAnalyzer,
    interviewPlanner: InterviewPlanner = defaultInterviewPlanner,
    interviewAgent: InterviewAgent = defaultInterviewAgent,
    answerEvaluator: AnswerEvaluator = defaultAnswerEvaluator,
    evidenceSynthesizer: EvidenceSynthesizer = defaultEvidenceSynthesizer
  ) {
    this.courseAnalyzer = courseAnalyzer;
    this.interviewPlanner = interviewPlanner;
    this.interviewAgent = interviewAgent;
    this.answerEvaluator = answerEvaluator;
    this.evidenceSynthesizer = evidenceSynthesizer;
  }

  private inMemorySessions: Map<string, InterviewSession> = new Map();
  private activeId: string | null = null;

  // Load all sessions from local storage or memory
  public getAllSessions(): InterviewSession[] {
    if (typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem(STORAGE_KEY_SESSIONS);
        if (saved) return JSON.parse(saved);
      } catch {
        // ignore
      }
    }
    return Array.from(this.inMemorySessions.values());
  }

  // Get active session ID
  public getActiveSessionId(): string | null {
    if (typeof localStorage !== 'undefined') {
      try {
        return localStorage.getItem(STORAGE_KEY_ACTIVE_ID);
      } catch {
        return null;
      }
    }
    return this.activeId;
  }

  // Save session to storage
  public saveSession(session: InterviewSession) {
    this.inMemorySessions.set(session.sessionId, session);
    if (session.status === 'in_progress') {
      this.activeId = session.sessionId;
    } else if (this.activeId === session.sessionId) {
      this.activeId = null;
    }

    if (typeof localStorage !== 'undefined') {
      try {
        const all = this.getAllSessions().filter((s) => s.sessionId !== session.sessionId);
        all.unshift(session);
        localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(all));
        if (session.status === 'in_progress') {
          localStorage.setItem(STORAGE_KEY_ACTIVE_ID, session.sessionId);
        } else {
          localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
        }
      } catch {
        // ignore
      }
    }
  }

  // Get session by ID
  public getSessionById(sessionId: string): InterviewSession | null {
    const all = this.getAllSessions();
    return all.find((s) => s.sessionId === sessionId) || this.inMemorySessions.get(sessionId) || null;
  }

  // Start new interview session
  public async startSession(
    course: LearningEntry,
    config: InterviewConfig,
    employeeId: string = 'EMP-40912'
  ): Promise<InterviewSession> {
    const sessionId = `val-sess-${Date.now()}`;

    // 1. Course Analyzer Agent creates knowledge boundary
    const courseKnowledge = await this.courseAnalyzer.analyzeCourse(course);

    // 2. Interview Planner Agent creates plan
    const interviewPlan = await this.interviewPlanner.createPlan(courseKnowledge, config);

    // Initial session shell
    const initialSession: InterviewSession = {
      sessionId,
      employeeId,
      courseId: course.id,
      courseName: course.courseName,
      provider: course.provider,
      status: 'in_progress',
      config,
      courseKnowledge,
      interviewPlan,
      currentTopic: courseKnowledge.topics[0]?.name || course.courseName,
      currentConcept: courseKnowledge.topics[0]?.concepts[0]?.name || 'Core Principles',
      questionNumber: 1,
      questionsAsked: [],
      answers: {},
      evaluations: [],
      demonstratedConcepts: [],
      partialConcepts: [],
      unclearConcepts: [],
      misconceptions: [],
      topicsCovered: [],
      conceptsCovered: [],
      evidenceCollected: {},
      decisions: [],
      startedAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
    };

    // 3. Planner decides first target
    const adaptation = await this.interviewPlanner.adaptPlan(interviewPlan, null, initialSession);

    // 4. Interview Agent generates first question
    const firstQuestion = await this.interviewAgent.generateQuestion(
      initialSession,
      adaptation.targetTopic,
      adaptation.targetConcept,
      'conceptual_understanding'
    );

    // Initial decision trace
    const firstDecision: OrchestratorDecision = {
      step: 1,
      timestamp: new Date().toISOString(),
      previousEvaluationSummary: 'Session initiated. Establishing course syllabus boundary.',
      decisionType: 'advance_to_next_concept',
      nextFocus: adaptation.targetConcept,
      reason: adaptation.reason,
    };

    const finalSession: InterviewSession = {
      ...initialSession,
      currentTopic: adaptation.targetTopic,
      currentConcept: adaptation.targetConcept,
      questionsAsked: [firstQuestion],
      decisions: [firstDecision],
    };

    this.saveSession(finalSession);
    return finalSession;
  }

  // Submit candidate answer
  public async submitAnswer(
    sessionId: string,
    answerText: string
  ): Promise<{
    session: InterviewSession;
    completed: boolean;
    report?: SkillValidationReport;
    decision?: OrchestratorDecision;
  }> {
    const session = this.getSessionById(sessionId);
    if (!session) {
      throw new Error(`Session with ID ${sessionId} not found`);
    }

    const currentQuestion = session.questionsAsked[session.questionsAsked.length - 1];
    if (!currentQuestion) {
      throw new Error('No active question in current session');
    }

    // 1. Answer Evaluator Agent analyzes response
    const evaluation = await this.answerEvaluator.evaluateAnswer(
      currentQuestion,
      answerText,
      session.courseKnowledge
    );

    // 2. Update session memory & evidence state
    const updatedAnswers = { ...session.answers, [currentQuestion.id]: answerText };
    const updatedEvaluations = [...session.evaluations, evaluation];

    const demonstratedConcepts = Array.from(
      new Set([...session.demonstratedConcepts, ...evaluation.demonstratedConcepts])
    );
    const partialConcepts = Array.from(
      new Set([...session.partialConcepts, ...evaluation.partiallyDemonstrated])
    ).filter((c) => !demonstratedConcepts.includes(c));
    const unclearConcepts = Array.from(
      new Set([...session.unclearConcepts, ...evaluation.unclearConcepts])
    );
    const misconceptions = Array.from(
      new Set([...session.misconceptions, ...evaluation.misconceptions])
    );

    const updatedEvidence = { ...session.evidenceCollected };
    evaluation.demonstratedConcepts.forEach((c) => {
      updatedEvidence[c] = 'demonstrated';
    });
    evaluation.partiallyDemonstrated.forEach((c) => {
      if (updatedEvidence[c] !== 'demonstrated') {
        updatedEvidence[c] = 'partially_demonstrated';
      }
    });
    evaluation.unclearConcepts.forEach((c) => {
      if (!updatedEvidence[c]) {
        updatedEvidence[c] = 'unclear';
      }
    });

    const topicsCovered = Array.from(
      new Set([...session.topicsCovered, currentQuestion.topicName])
    );
    const conceptsCovered = Array.from(
      new Set([...session.conceptsCovered, currentQuestion.conceptName])
    );

    let workingSession: InterviewSession = {
      ...session,
      answers: updatedAnswers,
      evaluations: updatedEvaluations,
      demonstratedConcepts,
      partialConcepts,
      unclearConcepts,
      misconceptions,
      evidenceCollected: updatedEvidence,
      topicsCovered,
      conceptsCovered,
      lastActiveAt: new Date().toISOString(),
    };

    // 3. Interview Planner Agent decides next step based on answer evaluation
    const adaptation = await this.interviewPlanner.adaptPlan(
      session.interviewPlan,
      evaluation,
      workingSession
    );

    // Check if interview concluded
    if (adaptation.nextAction === 'finish') {
      const report = this.evidenceSynthesizer.synthesizeReport(workingSession);
      const conclusionDecision: OrchestratorDecision = {
        step: workingSession.decisions.length + 1,
        timestamp: new Date().toISOString(),
        previousEvaluationSummary: `Answer evaluation complete: ${evaluation.evidenceStrength} evidence strength.`,
        decisionType: 'conclude_interview',
        nextFocus: 'Evidence Synthesis & Skill Validation Report',
        reason: adaptation.reason,
      };

      workingSession = {
        ...workingSession,
        status: 'completed',
        completedAt: new Date().toISOString(),
        validationReport: report,
        decisions: [...workingSession.decisions, conclusionDecision],
      };

      this.saveSession(workingSession);
      return { session: workingSession, completed: true, report, decision: conclusionDecision };
    }

    // 4. Generate next question via Interview Agent
    let questionType: 'targeted_follow_up' | 'scenario_based' | 'debugging_reasoning' | 'conceptual_understanding' =
      'conceptual_understanding';
    let followUpContext: { previousEvaluation: any; reason: string } | undefined;

    if (adaptation.nextAction === 'ask_follow_up') {
      questionType = 'targeted_follow_up';
      followUpContext = { previousEvaluation: evaluation, reason: adaptation.reason };
    } else if (adaptation.nextAction === 'diagnostic') {
      questionType = 'debugging_reasoning';
      followUpContext = { previousEvaluation: evaluation, reason: adaptation.reason };
    } else if (adaptation.nextAction === 'simplify') {
      questionType = 'scenario_based';
      followUpContext = { previousEvaluation: evaluation, reason: adaptation.reason };
    }

    const nextQuestion = await this.interviewAgent.generateQuestion(
      workingSession,
      adaptation.targetTopic,
      adaptation.targetConcept,
      questionType,
      followUpContext
    );

    let decisionType: OrchestratorDecision['decisionType'] = 'advance_to_next_concept';
    if (adaptation.nextAction === 'ask_follow_up') decisionType = 'targeted_follow_up';
    if (adaptation.nextAction === 'simplify') decisionType = 'simplify_and_reframe';
    if (adaptation.nextAction === 'diagnostic') decisionType = 'diagnostic_on_misconception';

    const nextDecision: OrchestratorDecision = {
      step: workingSession.decisions.length + 1,
      timestamp: new Date().toISOString(),
      previousEvaluationSummary: `Question #${currentQuestion.questionNumber} evaluated: [${evaluation.evidenceStrength.toUpperCase()}] evidence strength on [${currentQuestion.conceptName}].`,
      decisionType,
      nextFocus: adaptation.targetConcept,
      reason: adaptation.reason,
    };

    const finalSession: InterviewSession = {
      ...workingSession,
      currentTopic: adaptation.targetTopic,
      currentConcept: adaptation.targetConcept,
      questionNumber: workingSession.questionsAsked.length + 1,
      questionsAsked: [...workingSession.questionsAsked, nextQuestion],
      decisions: [...workingSession.decisions, nextDecision],
    };

    this.saveSession(finalSession);
    return { session: finalSession, completed: false, decision: nextDecision };
  }

  // Skip current question
  public async skipQuestion(sessionId: string): Promise<InterviewSession> {
    const session = this.getSessionById(sessionId);
    if (!session) throw new Error('Session not found');

    const currentQuestion = session.questionsAsked[session.questionsAsked.length - 1];
    if (!currentQuestion) return session;

    const evaluation = {
      questionId: currentQuestion.id,
      questionNumber: currentQuestion.questionNumber,
      answerText: '[Candidate chose to skip this question]',
      demonstratedConcepts: [],
      partiallyDemonstrated: [],
      unclearConcepts: [currentQuestion.conceptName],
      misconceptions: [],
      evidenceStrength: 'weak' as const,
      followUpRequired: false,
      reasoning: 'Candidate skipped the question. Concept marked as not demonstrated.',
      evaluatedAt: new Date().toISOString(),
    };

    return (await this.submitAnswer(sessionId, '[Question Skipped by Employee]')).session;
  }

  // End interview early
  public async endInterviewEarly(sessionId: string): Promise<{
    session: InterviewSession;
    report: SkillValidationReport;
  }> {
    const session = this.getSessionById(sessionId);
    if (!session) throw new Error('Session not found');

    const report = this.evidenceSynthesizer.synthesizeReport(session);
    const conclusionDecision: OrchestratorDecision = {
      step: session.decisions.length + 1,
      timestamp: new Date().toISOString(),
      previousEvaluationSummary: 'Employee requested early conclusion of the validation session.',
      decisionType: 'conclude_interview',
      nextFocus: 'Skill Validation Report Synthesis',
      reason: 'Interview session ended early. Synthesizing evidence from completed questions.',
    };

    const completedSession: InterviewSession = {
      ...session,
      status: 'completed',
      completedAt: new Date().toISOString(),
      validationReport: report,
      decisions: [...session.decisions, conclusionDecision],
    };

    this.saveSession(completedSession);
    return { session: completedSession, report };
  }
}

export const orchestrator = new InterviewOrchestrator();
