import { AgentState } from '../agentTypes';

// In-memory state is sufficient for the hackathon demo. State is isolated by
// sessionId + employeeId so two users inspecting the same employee do not
// automatically share conversational state.
const STATE_TTL_MS = 30 * 60 * 1000;
const stateStore = new Map<string, AgentState>();
const stateLocks = new Map<string, Promise<unknown>>();

export function buildStateKey(employeeId: string, sessionId = 'demo'): string {
  return `${sessionId.trim() || 'demo'}::${employeeId.trim()}`;
}

function isExpired(state: AgentState): boolean {
  const updated = Date.parse(state.updatedAt);
  return Number.isFinite(updated) && Date.now() - updated > STATE_TTL_MS;
}

function createFreshState(employeeId: string, sessionId: string): AgentState {
  return {
    sessionId,
    employeeId,
    employeeProfile: null,
    profileFingerprint: null,
    talentProfile: null,
    targetRoleId: null,
    roleMatches: null,
    skillGapAnalysis: null,
    careerRoadmap: null,
    lastIntent: null,
    updatedAt: new Date().toISOString(),
  };
}

export function getAgentState(employeeId: string, sessionId = 'demo'): AgentState {
  const key = buildStateKey(employeeId, sessionId);
  const existing = stateStore.get(key);
  if (existing && !isExpired(existing)) return existing;

  if (existing) stateStore.delete(key);
  const fresh = createFreshState(employeeId, sessionId);
  stateStore.set(key, fresh);
  return fresh;
}

export function updateAgentState(
  employeeId: string,
  sessionId: string,
  patch: Partial<AgentState>
): AgentState {
  const key = buildStateKey(employeeId, sessionId);
  const current = getAgentState(employeeId, sessionId);
  const updated: AgentState = {
    ...current,
    ...patch,
    sessionId,
    employeeId,
    updatedAt: new Date().toISOString(),
  };
  stateStore.set(key, updated);
  return updated;
}

/**
 * Serializes agent runs for one session/employee. This prevents two requests
 * arriving at the same time from interleaving state updates and overwriting
 * each other's target role, gap analysis or roadmap.
 */
export async function withAgentStateLock<T>(
  employeeId: string,
  sessionId: string,
  task: () => Promise<T>
): Promise<T> {
  const key = buildStateKey(employeeId, sessionId);
  const previous = stateLocks.get(key) || Promise.resolve();
  const run = previous.catch(() => undefined).then(task);
  stateLocks.set(key, run);
  try {
    return await run;
  } finally {
    if (stateLocks.get(key) === run) stateLocks.delete(key);
  }
}

export function clearAgentState(employeeId: string, sessionId = 'demo'): void {
  stateStore.delete(buildStateKey(employeeId, sessionId));
}
