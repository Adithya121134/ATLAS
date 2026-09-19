import { LearningEntry, ValidationStatus } from './employee';

export interface CourseConcept {
  id: string;
  name: string;
  description: string;
  difficulty: 'foundation' | 'intermediate' | 'advanced';
  keyTerms: string[];
  isInterviewable: boolean;
}

export interface CourseTopic {
  id: string;
  name: string;
  description: string;
  concepts: CourseConcept[];
  difficulty: 'foundation' | 'intermediate' | 'advanced';
}

export interface CourseKnowledgeGraph {
  courseId: string;
  courseName: string;
  provider: string;
  isDemoCourse?: boolean;
  description: string;
  topics: CourseTopic[];
  allowedTopics: string[];
  allowedConcepts: string[];
  excludedTopics: string[];
  strictBoundaryStatement: string;
  estimatedCoverage: string;
}

export type InterviewMode = 'adaptive' | 'standard';
export type InterviewLength = 'quick' | 'standard' | 'deep'; // quick: 3-4 Qs, standard: 5-6 Qs, deep: 7-8 Qs
export type PreferredDifficulty = 'foundation' | 'mixed' | 'challenging';

export interface InterviewConfig {
  mode: InterviewMode;
  length: InterviewLength;
  preferredDifficulty: PreferredDifficulty;
}

export type QuestionType =
  | 'conceptual_understanding'
  | 'explain_in_own_words'
  | 'scenario_based'
  | 'compare_and_contrast'
  | 'debugging_reasoning'
  | 'application_within_scope'
  | 'targeted_follow_up';

export interface InterviewQuestion {
  id: string;
  questionNumber: number;
  text: string;
  topicId: string;
  topicName: string;
  conceptId: string;
  conceptName: string;
  questionType: QuestionType;
  difficulty: 'foundation' | 'intermediate' | 'advanced';
  boundaryJustification: string;
  expectedKeyElements: string[];
  isFollowUp?: boolean;
  followUpReason?: string;
  sampleAnswers?: {
    strong: string;
    partial: string;
    misconception: string;
  };
}

export interface InterviewPlan {
  id: string;
  courseId: string;
  targetTopics: string[];
  totalPlannedQuestions: number;
  initialDifficulty: 'foundation' | 'intermediate' | 'advanced';
  strategy: string;
  conceptsNeedingEvidence: string[];
}

export type ConceptEvidenceStatus =
  | 'demonstrated'
  | 'partially_demonstrated'
  | 'unclear'
  | 'not_assessed';

export interface AnswerEvaluation {
  questionId: string;
  questionNumber: number;
  answerText: string;
  demonstratedConcepts: string[];
  partiallyDemonstrated: string[];
  unclearConcepts: string[];
  misconceptions: string[];
  evidenceStrength: 'high' | 'moderate' | 'weak';
  followUpRequired: boolean;
  reasoning: string;
  evaluatedAt: string;
}

export interface OrchestratorDecision {
  step: number;
  timestamp: string;
  previousEvaluationSummary: string;
  decisionType:
    | 'advance_to_next_concept'
    | 'targeted_follow_up'
    | 'simplify_and_reframe'
    | 'diagnostic_on_misconception'
    | 'topic_evidence_sufficient'
    | 'conclude_interview';
  nextFocus: string;
  reason: string;
}

export type InterviewStatus =
  | 'configured'
  | 'in_progress'
  | 'completed'
  | 'abandoned';

export interface InterviewSession {
  sessionId: string;
  employeeId: string;
  courseId: string;
  courseName: string;
  provider: string;
  status: InterviewStatus;
  config: InterviewConfig;
  courseKnowledge: CourseKnowledgeGraph;
  interviewPlan: InterviewPlan;
  currentTopic: string;
  currentConcept: string;
  questionNumber: number;
  questionsAsked: InterviewQuestion[];
  answers: Record<string, string>;
  evaluations: AnswerEvaluation[];
  demonstratedConcepts: string[];
  partialConcepts: string[];
  unclearConcepts: string[];
  misconceptions: string[];
  topicsCovered: string[];
  conceptsCovered: string[];
  evidenceCollected: Record<string, ConceptEvidenceStatus>;
  decisions: OrchestratorDecision[];
  startedAt: string;
  lastActiveAt: string;
  completedAt?: string;
  validationReport?: SkillValidationReport;

  // Mobile Companion & Integrity Signals
  hostToken?: string;
  pairToken?: string;
  mobilePaired?: boolean;
  mobileCameraActive?: boolean;
  laptopCameraActive?: boolean;
  dualCameraActive?: boolean;
  latestCompanionFrame?: string | null;
  latestCompanionFrameAt?: string | null;
  lastMobileHeartbeatAt?: string | null;
  pairExpiresAt?: string;
  generationMode?: 'gemini' | 'fallback';
  model?: string | null;
}

export interface SkillValidationReport {
  sessionId: string;
  courseId: string;
  courseName: string;
  provider: string;
  completedAt: string;
  topicsAssessed: {
    topicName: string;
    status: 'demonstrated' | 'partial' | 'not_assessed';
    concepts: { name: string; status: ConceptEvidenceStatus }[];
  }[];
  demonstratedConcepts: string[];
  partialConcepts: string[];
  unassessedConcepts: string[];
  misconceptionsDetected: string[];
  recommendedNextEvidence: string[];
  evidenceSummary: string;
  skillProfileUpdated: boolean;
  skillIdLinked: string;
  skillNameLinked: string;

  // Integrity summary
  integritySignals?: {
    mobilePaired: boolean;
    mobileCameraActive: boolean;
    laptopCameraActive: boolean;
    dualCameraActive: boolean;
    framesReceived?: number;
  };
}

export interface EvidenceTimelineEntry {
  id: string;
  skillName: string;
  date: string;
  title: string;
  type: 'learning' | 'assessment' | 'work_experience' | 'project';
  source: string;
  summary: string;
  validationImpact: string;
  sessionId?: string;
}

export type CourseValidationStatus =
  | 'NOT_VALIDATED'
  | 'IN_PROGRESS'
  | 'VALIDATED'
  | 'NEEDS_MORE_EVIDENCE';

export interface CourseCardItem {
  learningEntry: LearningEntry;
  validationStatus: CourseValidationStatus;
  lastValidatedAt?: string;
  activeSessionId?: string;
  validatedConceptsCount?: number;
  totalConceptsCount?: number;
  linkedSkillName: string;
}
