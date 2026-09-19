import { EmployeeProfile, TalentIntelligenceResult } from './types';

// ---------------------------------------------------------------------------
// Organizational role catalog
// ---------------------------------------------------------------------------
export interface OrgRole {
  roleId: string;
  title: string;
  department: string;
  level: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  aliases?: string[]; // common shorthand/abbreviations used in natural language, e.g. "ML Engineer"
}

// ---------------------------------------------------------------------------
// Role Matching Agent
// ---------------------------------------------------------------------------
export interface SkillEvidenceRef {
  skill: string;
  proficiencyScore: number;
  evidence: string;
}

export interface RoleMatchResult {
  roleId: string;
  title: string;
  department: string;
  matchScore: number; // 0-100, deterministic
  matchedSkills: SkillEvidenceRef[];
  partialSkills: SkillEvidenceRef[];
  missingSkills: string[];
  evidence: string[];
  explanation: string;
}

// ---------------------------------------------------------------------------
// Skill Gap Agent
// ---------------------------------------------------------------------------
export interface SkillGapItem {
  skill: string;
  priority: 'required' | 'preferred';
  proficiencyScore?: number;
  evidence?: string;
}

export interface SkillGapAnalysis {
  targetRoleId: string;
  targetRoleTitle: string;
  existingSkills: SkillEvidenceRef[];
  partialSkills: SkillEvidenceRef[];
  missingSkills: SkillGapItem[];
  priorityGaps: SkillGapItem[];
  readinessEstimate: number; // 0-100
  evidence: string[];
}

// ---------------------------------------------------------------------------
// Career Roadmap Agent
// ---------------------------------------------------------------------------
export interface RoadmapStep {
  step: string;
  type: 'course' | 'certification' | 'project' | 'internal-project' | 'mentoring' | 'practice';
  description: string;
  expectedOutcome: string;
  approximateDuration: string;
  priority: 'high' | 'medium' | 'low';
}

export interface CareerRoadmap {
  targetRoleId: string;
  targetRoleTitle: string;
  steps: RoadmapStep[];
  totalEstimatedDuration: string;
}

// ---------------------------------------------------------------------------
// Workforce Intelligence Agent
// ---------------------------------------------------------------------------
export interface WorkforceMatch {
  employeeId: string;
  employeeName: string;
  matchingSkills: SkillEvidenceRef[];
  gaps: string[];
  explanation: string;
}

export interface WorkforceSearchResult {
  request: string;
  requestedSkills: string[];
  relevantEmployees: WorkforceMatch[];
}

// ---------------------------------------------------------------------------
// Orchestrator / Intent Router
// ---------------------------------------------------------------------------
export type AgentIntent =
  | 'analyze_profile'
  | 'match_roles'
  | 'analyze_skill_gap'
  | 'generate_roadmap'
  | 'career_question'
  | 'workforce_search'
  | 'career_planning';

export interface AgentTraceEntry {
  agent: string;
  status: 'completed' | 'skipped' | 'failed';
  summary: string;
}

export interface AgentState {
  sessionId: string;
  employeeId: string;
  employeeProfile: EmployeeProfile | null;
  profileFingerprint: string | null;
  talentProfile: TalentIntelligenceResult | null;
  targetRoleId: string | null;
  roleMatches: RoleMatchResult[] | null;
  skillGapAnalysis: SkillGapAnalysis | null;
  careerRoadmap: CareerRoadmap | null;
  lastIntent: AgentIntent | null;
  updatedAt: string;
}

export interface AgentRunRequest {
  sessionId?: string;
  employeeId: string;
  message: string;
  employeeProfile?: EmployeeProfile;
  targetRoleId?: string;
  employees?: EmployeeProfile[]; // used for workforce_search
}

export interface AgentRunResponse {
  intent: AgentIntent;
  analysisMode?: 'gemini' | 'fallback';
  model?: string | null;
  fallbackReason?: string;
  agentsExecuted: string[];
  trace: AgentTraceEntry[];
  result: unknown;
  state: AgentState;
}
