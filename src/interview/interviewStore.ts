import { randomUUID } from 'node:crypto';
import type {
  InterviewSession,
  InterviewSessionStatus,
  InterviewReport,
  InterviewAnswerRecord,
} from '../interviewTypes';
import type { EmployeeProfile } from '../types';
import type { InterviewQuestion } from '../interviewTypes';

const SESSION_TTL_MS = 45 * 60 * 1000;
const sessions = new Map<string, InterviewSession>();

function token(): string {
  return randomUUID().replace(/-/g, '');
}

function isExpired(session: InterviewSession): boolean {
  return Date.parse(session.expiresAt) <= Date.now();
}

export function createStoredInterviewSession(args: {
  employeeProfile: EmployeeProfile;
  skillFocus: string;
  questions: InterviewQuestion[];
  generationMode: 'gemini' | 'fallback';
  model: string | null;
}): InterviewSession {
  clearExpiredInterviewSessions();
  const now = new Date();
  const session: InterviewSession = {
    sessionId: randomUUID(),
    hostToken: token(),
    pairToken: token(),
    employeeId: args.employeeProfile.id,
    employeeName: args.employeeProfile.name,
    employeeProfile: args.employeeProfile,
    skillFocus: args.skillFocus,
    status: 'awaiting-mobile',
    questions: args.questions,
    answers: [],
    currentQuestionIndex: 0,
    generationMode: args.generationMode,
    model: args.model,
    mobilePaired: false,
    mobileCameraActive: false,
    laptopCameraActive: false,
    dualCameraActive: false,
    latestCompanionFrame: null,
    latestCompanionFrameAt: null,
    lastMobileHeartbeatAt: null,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + SESSION_TTL_MS).toISOString(),
    report: null,
  };
  sessions.set(session.sessionId, session);
  return session;
}

export function getInterviewSession(sessionId: string): InterviewSession | null {
  const session = sessions.get(sessionId);
  if (!session) return null;
  if (isExpired(session)) {
    session.status = 'expired';
    return session;
  }
  return session;
}

export function requireHostSession(sessionId: string, hostToken: string): InterviewSession | null {
  const session = getInterviewSession(sessionId);
  if (!session || session.hostToken !== hostToken) return null;
  return session;
}

export function requirePairSession(sessionId: string, pairToken: string): InterviewSession | null {
  const session = getInterviewSession(sessionId);
  if (!session || session.pairToken !== pairToken) return null;
  return session;
}

export function markMobilePaired(session: InterviewSession, cameraActive: boolean): InterviewSession {
  session.mobilePaired = true;
  session.mobileCameraActive = Boolean(cameraActive);
  session.dualCameraActive = Boolean(session.laptopCameraActive && session.mobileCameraActive);
  session.lastMobileHeartbeatAt = new Date().toISOString();
  if (session.status === 'awaiting-mobile') session.status = 'ready';
  return session;
}

export function heartbeatMobile(session: InterviewSession, cameraActive: boolean): InterviewSession {
  session.mobilePaired = true;
  session.mobileCameraActive = Boolean(cameraActive);
  session.dualCameraActive = Boolean(session.laptopCameraActive && session.mobileCameraActive);
  session.lastMobileHeartbeatAt = new Date().toISOString();
  if (session.status === 'awaiting-mobile') session.status = 'ready';
  return session;
}

export function setCompanionFrame(session: InterviewSession, frameData: string): InterviewSession {
  session.latestCompanionFrame = frameData;
  session.latestCompanionFrameAt = new Date().toISOString();
  session.mobileCameraActive = true;
  session.dualCameraActive = Boolean(session.laptopCameraActive && session.mobileCameraActive);
  return session;
}

export function setLaptopCameraActive(session: InterviewSession, active: boolean): InterviewSession {
  session.laptopCameraActive = Boolean(active);
  session.dualCameraActive = Boolean(session.laptopCameraActive && session.mobileCameraActive);
  return session;
}

export function markInterviewStarted(session: InterviewSession): void {
  if (session.status !== 'completed' && session.status !== 'expired') session.status = 'in-progress';
}

export function addInterviewAnswer(session: InterviewSession, answer: InterviewAnswerRecord): void {
  const existing = session.answers.findIndex((item) => item.questionId === answer.questionId);
  if (existing >= 0) session.answers[existing] = answer;
  else session.answers.push(answer);
  session.currentQuestionIndex = Math.min(session.questions.length, session.answers.length);
  if (session.answers.length >= session.questions.length) session.status = 'completed';
  else session.status = 'in-progress';
}

export function setInterviewReport(session: InterviewSession, report: InterviewReport): void {
  session.report = report;
  session.status = 'completed';
}

export function setInterviewStatus(session: InterviewSession, status: InterviewSessionStatus): void {
  session.status = status;
}

export function clearExpiredInterviewSessions(): void {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (Date.parse(session.expiresAt) <= now) sessions.delete(id);
  }
}
