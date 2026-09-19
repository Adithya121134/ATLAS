// ============================================================
// HR / Workforce Intelligence Module - Type Definitions
// These interfaces are designed to be shared across all team modules.
// ============================================================

export type AvailabilityStatus =
  | 'available'
  | 'partially_available'
  | 'fully_allocated'
  | 'available_soon';

export type ProjectStatus = 'completed' | 'in_progress' | 'upcoming';

export type SkillCategory =
  | 'technical'
  | 'leadership'
  | 'communication'
  | 'product'
  | 'data'
  | 'cloud'
  | 'design'
  | 'process';

export type CapabilityType =
  | 'explicit'
  | 'transferable'
  | 'hidden'
  | 'potential';

export type RoleStatus = 'open' | 'filled' | 'on_hold' | 'closed';

export type GapSeverity = 'low' | 'medium' | 'high' | 'critical';

// -------------------------------------------------------
// Skill
// -------------------------------------------------------
export interface Skill {
  name: string;
  category: SkillCategory;
  proficiency: number; // 0-100
  confidence: number; // 0-100 — how confident the system is in this skill
  evidence?: string;
  yearsOfExperience?: number;
}

// -------------------------------------------------------
// Hidden / Transferable Capability
// -------------------------------------------------------
export interface HiddenCapability {
  name: string;
  type: CapabilityType;
  confidence: number; // 0-100
  evidence: string; // Required — must be evidence-based
  sourceProject?: string;
}

// -------------------------------------------------------
// Project (Completed, Current, or Upcoming)
// -------------------------------------------------------
export interface Project {
  id: string;
  name: string;
  description: string;
  role: string;
  status: ProjectStatus;
  allocation: number; // percentage 0-100
  startDate: string; // ISO date
  expectedEndDate: string; // ISO date
  skills: string[];
  achievements?: string[];
  teamSize?: number;
  department?: string;
}

// -------------------------------------------------------
// Work History (legacy / general)
// -------------------------------------------------------
export interface WorkHistory {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  description: string;
  skills: string[];
}

// -------------------------------------------------------
// Learning Activity
// -------------------------------------------------------
export interface LearningActivity {
  title: string;
  type: 'course' | 'workshop' | 'certification' | 'self_study' | 'mentoring';
  provider?: string;
  completedDate?: string;
  inProgress?: boolean;
  skills: string[];
}

// -------------------------------------------------------
// Certification
// -------------------------------------------------------
export interface Certification {
  name: string;
  issuer: string;
  issuedDate: string;
  expiryDate?: string;
  skills: string[];
}

// -------------------------------------------------------
// Availability
// -------------------------------------------------------
export interface Availability {
  currentAllocation: number; // 0-100
  upcomingAllocation: number; // 0-100
  availableCapacity: number; // 0-100 (calculated)
  status: AvailabilityStatus;
  availableFrom?: string; // ISO date — if available_soon
  notes?: string;
}

// -------------------------------------------------------
// Employee
// -------------------------------------------------------
export interface Employee {
  id: string;
  name: string;
  email?: string;
  avatar?: string; // initials or URL
  currentRole: string;
  department: string;
  experienceYears: number;
  profileStrength: number; // 0-100

  completedProjects: Project[];
  currentProjects: Project[];
  upcomingProjects: Project[];

  skills: Skill[];
  transferableSkills: HiddenCapability[];
  hiddenCapabilities: HiddenCapability[];
  potentialCapabilities: HiddenCapability[];

  learningActivities: LearningActivity[];
  certifications: Certification[];
  workHistory?: WorkHistory[];

  availability: Availability;

  location?: string;
  bio?: string;
}

// -------------------------------------------------------
// Internal Role
// -------------------------------------------------------
export interface InternalRole {
  id: string;
  title: string;
  department: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  status: RoleStatus;
  createdDate: string;
  startDate?: string;
  duration?: string; // e.g. "6 months"
  allocationRequired?: number; // 0-100
  potentialMatches?: number; // cached count
  postedBy?: string;
}

// -------------------------------------------------------
// Skill Gap
// -------------------------------------------------------
export interface SkillGap {
  targetRole: string;
  requiredSkills: string[];
  existingSkills: string[];
  missingSkills: string[];
  severity: GapSeverity;
  developmentSuggestions?: DevelopmentSuggestion[];
}

// -------------------------------------------------------
// Development Suggestion
// -------------------------------------------------------
export interface DevelopmentSuggestion {
  type: 'course' | 'certification' | 'project' | 'mentoring' | 'internal_opportunity';
  title: string;
  description: string;
  estimatedDuration?: string;
  provider?: string;
  skill: string;
}

// -------------------------------------------------------
// Talent Match
// -------------------------------------------------------
export interface TalentMatch {
  employee: Employee;
  matchScore: number; // 0-100 (AI-Assisted Talent Match Score)
  matchedSkills: string[];
  missingSkills: string[];
  preferredMatches: string[];
  experienceCompatibility: 'strong' | 'adequate' | 'below_required';
  availabilityStatus: AvailabilityStatus;
  currentProject?: string;
  upcomingProject?: string;
  explanation: string;
  strengths: string[];
  gaps: string[];
  skillMatchScore: number; // separate from overall (no availability)
  availabilityScore: number; // 0-100
}

// -------------------------------------------------------
// Workforce Skill Distribution
// -------------------------------------------------------
export interface WorkforceSkillStat {
  skill: string;
  employeeCount: number;
  percentage: number;
}

// -------------------------------------------------------
// Workforce Gap
// -------------------------------------------------------
export interface WorkforceGap {
  skill: string;
  currentCount: number;
  requiredCount: number;
  gap: number;
  severity: GapSeverity;
  suggestedAction: string;
}

// -------------------------------------------------------
// Talent Radar Capability
// -------------------------------------------------------
export interface TalentRadarCapability {
  name: string;
  type: CapabilityType;
  employeeCount: number;
  averageConfidence: number;
  description: string;
  employees: TalentRadarEmployee[];
}

export interface TalentRadarEmployee {
  employeeId: string;
  name: string;
  currentRole: string;
  department: string;
  confidence: number;
  evidence: string;
  availability: AvailabilityStatus;
  currentProject?: string;
  upcomingProject?: string;
}

// -------------------------------------------------------
// Scenario / Project Staffing Simulation
// -------------------------------------------------------
export interface Scenario {
  id: string;
  projectName: string;
  projectDescription: string;
  department?: string;
  startDate: string;
  endDate: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredCapabilities: string[];
  preferredCapabilities: string[];
  desiredTeamSize: number;
}

export interface ScenarioTeamMember {
  employee: Employee;
  contributionScore: number; // 0-100
  recommendedContribution: string;
  matchedSkills: string[];
  matchedCapabilities: string[];
  availability: AvailabilityStatus;
  availabilityNote?: string;
  currentCommitment?: string;
  upcomingCommitment?: string;
}

export interface TeamSkillCoverage {
  skill: string;
  covered: boolean;
  coveredBy?: string[];
}

export interface ScenarioResult {
  scenario: Scenario;
  recommendedTeam: ScenarioTeamMember[];
  teamSkillCoverage: TeamSkillCoverage[];
  coveragePercentage: number;
  skillGaps: string[];
  availabilityConflicts: string[];
  insights: string[];
  recommendations: ScenarioRecommendation[];
}

export interface ScenarioRecommendation {
  type: 'upskill' | 'internal_mentor' | 'more_internal' | 'external_hire';
  title: string;
  description: string;
  targetSkill?: string;
  targetEmployee?: string;
}

// -------------------------------------------------------
// Workforce Dashboard Stats
// -------------------------------------------------------
export interface WorkforceDashboardStats {
  totalEmployees: number;
  skillsIdentified: number;
  openInternalRoles: number;
  criticalSkillGaps: number;
  skillDistribution: WorkforceSkillStat[];
  topSkills: WorkforceSkillStat[];
  emergingGaps: WorkforceGap[];
  workforceInsight: string;
}

// -------------------------------------------------------
// Filter Options
// -------------------------------------------------------
export interface EmployeeFilters {
  search?: string;
  departments?: string[];
  roles?: string[];
  skills?: string[];
  experienceRange?: { min: number; max: number };
  availability?: AvailabilityStatus[];
  currentProject?: string;
  upcomingProject?: string;
  allocationRange?: { min: number; max: number };
  minProfileStrength?: number;
  hasHiddenCapability?: string;
  hasTransferableSkill?: string;
}

export interface TalentSearchFilters {
  roleId?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  departments?: string[];
  availability?: AvailabilityStatus[];
  currentProjectConstraint?: string;
  upcomingProjectConstraint?: string;
}
