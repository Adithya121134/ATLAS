import {
  EmployeeProfile,
  SkillProfileItem,
  SkillEvidenceItem,
  EvidenceType,
  ValidationStatus,
  SkillCategory,
  BasicInfo,
  WorkExperienceEntry,
  ProjectEntry,
  LearningEntry,
  CertificationEntry,
  LearningActivityEntry,
  CareerInterests,
  SkillAnalysisResult,
  InternalRoleOpportunity,
} from './employee';

// ============================================================
// Canonical Talent Intelligence Platform - Unified Contracts
// ============================================================

export type AvailabilityStatus =
  | 'available'
  | 'partially_available'
  | 'fully_allocated'
  | 'available_soon';

export type RoleStatus = 'open' | 'filled' | 'on_hold' | 'closed';

export type GapSeverity = 'low' | 'medium' | 'high' | 'critical';

export type CapabilityType = 'explicit' | 'transferable' | 'hidden' | 'potential';

export interface HiddenCapability {
  name: string;
  type: CapabilityType;
  confidence: number; // 0-100
  evidence: string; // Required — must be evidence-grounded
  sourceProject?: string;
}

export interface Availability {
  currentAllocation: number; // 0-100
  upcomingAllocation: number; // 0-100
  availableCapacity: number; // 0-100
  status: AvailabilityStatus;
  availableFrom?: string;
  notes?: string;
}

export interface HRProject {
  id: string;
  name: string;
  description: string;
  role: string;
  status: 'completed' | 'in_progress' | 'upcoming';
  allocation: number;
  startDate: string;
  expectedEndDate: string;
  skills: string[];
  achievements?: string[];
  teamSize?: number;
  department?: string;
}

/**
 * Canonical Employee Entity
 * Represents the single source of truth for both Personal (Employee) and Workforce (HR) views.
 */
export interface CanonicalEmployee {
  id: string;
  name: string;
  email: string;
  currentRole: string;
  department: string;
  experienceYears: number;
  location?: string;
  bio?: string;
  profileStrength: number; // 0-100

  // Evidence-grounded capabilities
  skills: SkillProfileItem[];
  transferableSkills: HiddenCapability[];
  hiddenCapabilities: HiddenCapability[];
  potentialCapabilities: HiddenCapability[];

  // Structured Evidence Sources
  workExperience: WorkExperienceEntry[];
  projects: ProjectEntry[];
  learning: LearningEntry[];
  certifications: CertificationEntry[];
  learningActivities: LearningActivityEntry[];
  careerInterests: CareerInterests;

  // Organizational views
  completedProjects: HRProject[];
  currentProjects: HRProject[];
  upcomingProjects: HRProject[];
  availability: Availability;

  lastUpdated: string;
}

/**
 * Canonical Internal Role Entity
 * Shared identically between HR role creation and Employee internal opportunities.
 */
export interface CanonicalRole {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  status: RoleStatus;
  createdDate: string;
  startDate?: string;
  duration?: string;
  allocationRequired?: number;
  potentialMatches?: number;
  postedBy?: string;
}

/**
 * Talent Match Result for Role Matching & Staffing
 */
export interface CanonicalTalentMatch {
  employee: CanonicalEmployee;
  matchScore: number; // 0-100
  skillMatchScore: number;
  availabilityScore: number;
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
}

/**
 * Talent Radar Discovery Item
 */
export interface TalentRadarCapability {
  name: string;
  type: CapabilityType;
  employeeCount: number;
  averageConfidence: number;
  description: string;
  employees: {
    employeeId: string;
    name: string;
    currentRole: string;
    department: string;
    confidence: number;
    evidence: string;
    availability: AvailabilityStatus;
    currentProject?: string;
    upcomingProject?: string;
  }[];
}

/**
 * Scenario Simulation Contracts
 */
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
  employee: CanonicalEmployee;
  contributionScore: number;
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

export interface ScenarioRecommendation {
  type: 'upskill' | 'internal_mentor' | 'more_internal' | 'external_hire';
  title: string;
  description: string;
  targetSkill?: string;
  targetEmployee?: string;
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

/**
 * Workforce Intelligence Summary Stats
 */
export interface WorkforceSkillStat {
  skill: string;
  employeeCount: number;
  percentage: number;
}

export interface WorkforceGap {
  skill: string;
  currentCount: number;
  requiredCount: number;
  gap: number;
  severity: GapSeverity;
  suggestedAction: string;
}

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
