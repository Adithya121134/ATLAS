import type { EmployeeProfile } from './types';

export type InterviewDifficulty = 'foundation' | 'intermediate' | 'advanced';
export type InterviewEvidenceLevel = 'strong' | 'moderate' | 'limited' | 'insufficient';
export type InterviewMode = 'gemini' | 'fallback';

export interface InterviewQuestion {
  questionId: string;
  skill: string;
  difficulty: InterviewDifficulty;
  prompt: string;
  sourceEvidence: string[];
  expectedSignals: string[];
}

export type PublicInterviewQuestion = Omit<InterviewQuestion, 'expectedSignals'>;

export interface InterviewAnswerEvaluation {
  questionId: string;
  score: number; // 0-100 evidence-strength estimate, never an employment decision
  evidenceLevel: InterviewEvidenceLevel;
  strengths: string[];
  gaps: string[];
  feedback: string;
  analysisMode: InterviewMode;
  model: string | null;
}

export interface InterviewAnswerRecord {
  questionId: string;
  answer: string;
  submittedAt: string;
  evaluation: InterviewAnswerEvaluation;
}

export interface InterviewIntegritySignals {
  mobilePaired: boolean;
  mobileCameraActive: boolean;
  laptopCameraActive?: boolean;
  dualCameraActive?: boolean;
  lastMobileHeartbeatAt: string | null;
  note: string;
}

export interface InterviewReport {
  sessionId: string;
  employeeId: string;
  employeeName: string;
  skillFocus: string;
  answeredQuestions: number;
  overallEvidenceScore: number;
  evidenceLevel: InterviewEvidenceLevel;
  validatedSignals: string[];
  developmentSignals: string[];
  summary: string;
  integrity: InterviewIntegritySignals;
  generatedAt: string;
  decisionSupportNotice: string;
}

export type InterviewSessionStatus = 'awaiting-mobile' | 'ready' | 'in-progress' | 'completed' | 'expired';

export interface InterviewSession {
  sessionId: string;
  hostToken: string;
  pairToken: string;
  employeeId: string;
  employeeName: string;
  employeeProfile: EmployeeProfile;
  skillFocus: string;
  status: InterviewSessionStatus;
  questions: InterviewQuestion[];
  answers: InterviewAnswerRecord[];
  currentQuestionIndex: number;
  generationMode: InterviewMode;
  model: string | null;
  mobilePaired: boolean;
  mobileCameraActive: boolean;
  laptopCameraActive?: boolean;
  dualCameraActive?: boolean;
  latestCompanionFrame?: string | null;
  latestCompanionFrameAt?: string | null;
  lastMobileHeartbeatAt: string | null;
  createdAt: string;
  expiresAt: string;
  report: InterviewReport | null;
}

export interface CreateInterviewSessionRequest {
  employeeProfile: EmployeeProfile;
  skillFocus: string;
  questionCount?: number;
}
