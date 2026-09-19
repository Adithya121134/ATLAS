import {
  AgentRunRequest,
  AgentRunResponse,
  AgentTraceEntry,
  AgentIntent,
  RoleMatchResult,
} from '../agentTypes';
import { ORG_ROLES } from '../data/roleCatalog';
import { runTalentDiscoveryAgent } from '../agents/talentDiscoveryAgent';
import { runRoleMatchingAgent } from '../agents/roleMatchingAgent';
import { runSkillGapAgent } from '../agents/skillGapAgent';
import { runCareerRoadmapAgent } from '../agents/careerRoadmapAgent';
import { runCareerAssistantAgent } from '../agents/careerAssistantAgent';
import { runWorkforceIntelligenceAgent } from '../agents/workforceIntelligenceAgent';
import { routeIntent } from './intentRouter';
import { getAgentState, updateAgentState, withAgentStateLock } from './agentState';
import { employeeProfileFingerprint, sanitizeEmployeeProfile } from '../utils/profileSafety';

// -----------------------------------------------------------------------
// Career Orchestrator
// Owns cross-agent coordination. State is isolated by session + employee,
// and requests for the same state key are serialized to prevent races.
// -----------------------------------------------------------------------

function messageContainsRoleAlias(message: string, alias: string): boolean {
  const lowerMessage = message.toLowerCase();
  const lowerAlias = alias.toLowerCase();
  if (/^[a-z0-9]+$/.test(lowerAlias) && lowerAlias.length <= 3) {
    const escaped = lowerAlias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(lowerMessage);
  }
  return lowerMessage.includes(lowerAlias);
}

function findRoleFromMessage(message: string) {
  return ORG_ROLES.find((role) => {
    if (messageContainsRoleAlias(message, role.title)) return true;
    return (role.aliases || []).some((alias) => messageContainsRoleAlias(message, alias));
  });
}

export function resolveTargetRoleId(
  message: string,
  explicitId: string | undefined,
  existingTargetRoleId: string | null,
  _roleMatches: RoleMatchResult[] | null
): string | null {
  if (explicitId) return explicitId;
  const byTitleOrAlias = findRoleFromMessage(message);
  if (byTitleOrAlias) return byTitleOrAlias.roleId;
  if (existingTargetRoleId) return existingTargetRoleId;
  return null;
}

export async function runCareerOrchestrator(req: AgentRunRequest): Promise<AgentRunResponse> {
  const sessionId = req.sessionId?.trim() || 'demo';
  return withAgentStateLock(req.employeeId, sessionId, () => runCareerOrchestratorUnlocked({ ...req, sessionId }));
}

async function runCareerOrchestratorUnlocked(req: AgentRunRequest): Promise<AgentRunResponse> {
  const { employeeId, message } = req;
  const sessionId = req.sessionId || 'demo';
  const trace: AgentTraceEntry[] = [];
  const agentsExecuted: string[] = [];
  let state = getAgentState(employeeId, sessionId);

  if (req.targetRoleId && !ORG_ROLES.some((role) => role.roleId === req.targetRoleId)) {
    throw new OrchestratorError(`Unknown target role: ${req.targetRoleId}`);
  }

  // Store a strict, allow-listed source profile in state. When the employee's
  // evidence changes, invalidate all derived results so the profile can evolve.
  if (req.employeeProfile) {
    const sanitized = sanitizeEmployeeProfile(req.employeeProfile);
    const fingerprint = employeeProfileFingerprint(sanitized);
    if (fingerprint !== state.profileFingerprint) {
      state = updateAgentState(employeeId, sessionId, {
        employeeProfile: sanitized,
        profileFingerprint: fingerprint,
        talentProfile: null,
        roleMatches: null,
        skillGapAnalysis: null,
        careerRoadmap: null,
      });
      trace.push({
        agent: 'Agent State',
        status: 'completed',
        summary: 'Employee evidence changed; dependent talent intelligence was invalidated and will be recomputed.',
      });
    } else if (!state.employeeProfile) {
      state = updateAgentState(employeeId, sessionId, { employeeProfile: sanitized });
    }
  }

  const intent: AgentIntent = await routeIntent(message, Boolean(req.targetRoleId || state.targetRoleId));

  const ensureTalentProfile = async () => {
    if (state.talentProfile) {
      trace.push({ agent: 'Talent Discovery Agent', status: 'skipped', summary: 'Reused current evidence-backed talent profile.' });
      return;
    }
    if (!state.employeeProfile) {
      throw new OrchestratorError('employeeProfile is required to analyze this employee for the first time in this session.');
    }
    const { data } = await runTalentDiscoveryAgent(state.employeeProfile);
    state = updateAgentState(employeeId, sessionId, { talentProfile: data });
    agentsExecuted.push('talent-discovery');
    trace.push({ agent: 'Talent Discovery Agent', status: 'completed', summary: 'Employee talent profile analyzed from supplied evidence.' });
  };

  const ensureRoleMatches = async () => {
    await ensureTalentProfile();
    if (state.roleMatches) {
      trace.push({ agent: 'Role Matching Agent', status: 'skipped', summary: 'Reused current deterministic role matches.' });
      return;
    }
    const matches = await runRoleMatchingAgent(state.talentProfile!);
    state = updateAgentState(employeeId, sessionId, { roleMatches: matches });
    agentsExecuted.push('role-matching');
    trace.push({ agent: 'Role Matching Agent', status: 'completed', summary: `Evaluated ${matches.length} internal opportunities.` });
  };

  const ensureSkillGap = async () => {
    await ensureRoleMatches();
    const targetRoleId = resolveTargetRoleId(message, req.targetRoleId, state.targetRoleId, state.roleMatches);
    if (!targetRoleId) {
      throw new OrchestratorError(
        `A target role is required for this action. Available roles: ${ORG_ROLES.map((role) => role.title).join(', ')}.`
      );
    }
    if (state.skillGapAnalysis && state.skillGapAnalysis.targetRoleId === targetRoleId) {
      trace.push({ agent: 'Skill Gap Agent', status: 'skipped', summary: `Reused existing skill gap analysis for ${state.skillGapAnalysis.targetRoleTitle}.` });
      return;
    }
    const role = ORG_ROLES.find((item) => item.roleId === targetRoleId);
    const roleMatch = state.roleMatches!.find((item) => item.roleId === targetRoleId);
    if (!role || !roleMatch) throw new OrchestratorError(`Unknown target role: ${targetRoleId}`);

    const gapAnalysis = runSkillGapAgent(role, roleMatch);
    state = updateAgentState(employeeId, sessionId, {
      targetRoleId,
      skillGapAnalysis: gapAnalysis,
      careerRoadmap: null,
    });
    agentsExecuted.push('skill-gap');
    trace.push({ agent: 'Skill Gap Agent', status: 'completed', summary: `Priority skill gaps identified for ${role.title}.` });
  };

  const ensureRoadmap = async () => {
    await ensureSkillGap();
    if (state.careerRoadmap && state.careerRoadmap.targetRoleId === state.skillGapAnalysis!.targetRoleId) {
      trace.push({ agent: 'Career Roadmap Agent', status: 'skipped', summary: `Reused existing roadmap for ${state.careerRoadmap.targetRoleTitle}.` });
      return;
    }
    if (!state.employeeProfile) {
      throw new OrchestratorError('The source employee profile is unavailable for roadmap generation. Re-submit the employee profile.');
    }
    const roadmap = await runCareerRoadmapAgent(state.employeeProfile, state.skillGapAnalysis!);
    state = updateAgentState(employeeId, sessionId, { careerRoadmap: roadmap });
    agentsExecuted.push('career-roadmap');
    trace.push({ agent: 'Career Roadmap Agent', status: 'completed', summary: 'Evidence-aware development roadmap generated.' });
  };

  let result: unknown = null;

  switch (intent) {
    case 'analyze_profile':
      await ensureTalentProfile();
      result = state.talentProfile;
      break;

    case 'match_roles':
      await ensureRoleMatches();
      result = state.roleMatches;
      break;

    case 'analyze_skill_gap':
      await ensureSkillGap();
      result = state.skillGapAnalysis;
      break;

    case 'generate_roadmap':
      await ensureRoadmap();
      result = state.careerRoadmap;
      break;

    case 'career_planning': {
      // Career planning must resolve an actual catalog role. If the user is
      // explicitly asking to become/transition to a role, an unrecognized
      // title must not fall back to a target from an earlier conversation.
      const explicitTransitionRequest = /can i become|how do i become|transition (in)?to/i.test(message);
      const roleMention = findRoleFromMessage(message);
      if ((!req.targetRoleId && explicitTransitionRequest && !roleMention) ||
          (!req.targetRoleId && !state.targetRoleId && !roleMention)) {
        throw new OrchestratorError(
          `I could not resolve the requested target role from the current internal role catalog. Available roles: ${ORG_ROLES.map((role) => role.title).join(', ')}.`
        );
      }
      await ensureRoadmap();
      const answer = await runCareerAssistantAgent(message, state);
      agentsExecuted.push('career-assistant');
      trace.push({ agent: 'Career Assistant Agent', status: 'completed', summary: 'Synthesized an evidence-grounded answer from agent state.' });
      result = {
        answer,
        talentProfile: state.talentProfile,
        roleMatches: state.roleMatches,
        skillGapAnalysis: state.skillGapAnalysis,
        careerRoadmap: state.careerRoadmap,
      };
      break;
    }

    case 'career_question': {
      if (state.employeeProfile && !state.talentProfile) await ensureTalentProfile();
      const answer = await runCareerAssistantAgent(message, state);
      agentsExecuted.push('career-assistant');
      trace.push({ agent: 'Career Assistant Agent', status: 'completed', summary: 'Answered using current agent state.' });
      result = { answer };
      break;
    }

    case 'workforce_search': {
      if (!req.employees || req.employees.length === 0) {
        throw new OrchestratorError('workforce_search requires an "employees" array in the request.');
      }
      const searchResult = await runWorkforceIntelligenceAgent(message, req.employees);
      agentsExecuted.push('workforce-intelligence');
      trace.push({ agent: 'Workforce Intelligence Agent', status: 'completed', summary: `Searched ${req.employees.length} evidence-backed employee profiles.` });
      result = searchResult;
      break;
    }

    default:
      throw new OrchestratorError(`Unsupported intent: ${intent}`);
  }

  state = updateAgentState(employeeId, sessionId, { lastIntent: intent });
  const analysisMode = state.talentProfile?.analysisMode || (Boolean(process.env.GEMINI_API_KEY) ? 'gemini' : 'fallback');
  const model = state.talentProfile?.model !== undefined ? state.talentProfile.model : (analysisMode === 'gemini' ? 'gemini-3.8-flash' : null);
  const fallbackReason = state.talentProfile?.fallbackReason;

  return {
    intent,
    analysisMode,
    model,
    ...(fallbackReason ? { fallbackReason } : {}),
    agentsExecuted,
    trace,
    result,
    state,
  };
}

export class OrchestratorError extends Error {}
