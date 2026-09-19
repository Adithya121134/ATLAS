export type EvidenceType =
  | 'learning'
  | 'work_experience'
  | 'project'
  | 'certification'
  | 'activity'
  | 'assessment';

export type ValidationStatus =
  | 'not_assessed'
  | 'experience_based'
  | 'outcome_verified'
  | 'credential_verified'
  | 'assessment_verified';

export type SkillCategory =
  | 'technical'
  | 'domain'
  | 'transferable'
  | 'potential_capability'
  | 'strength';

export interface SkillEvidenceItem {
  description: string;
  type: EvidenceType;
  sourceTitle?: string;
  date?: string;
}

export interface SkillProfileItem {
  id: string;
  name: string;
  category: SkillCategory;
  evidence: SkillEvidenceItem[];
  interpretation: string;
  validationStatus: ValidationStatus;
  evidenceStrength?: 'high' | 'moderate' | 'exploratory';
}

export interface BasicInfo {
  fullName: string;
  currentRole: string;
  department: string;
  yearsOfExperience: number;
  careerInterestsSummary: string;
  email?: string;
  location?: string;
}

export interface WorkExperienceEntry {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string;
  achievements: string;
  technologies: string[];
}

export interface ProjectEntry {
  id: string;
  projectName: string;
  description: string;
  employeeContribution: string;
  technologies: string[];
  outcomeAchievement: string;
}

export interface LearningEntry {
  id: string;
  courseName: string;
  provider: string;
  topicsCovered: string[];
  completionDate: string;
}

export interface CertificationEntry {
  id: string;
  certificationName: string;
  issuingOrganization: string;
  issueDate: string;
  credentialUrl?: string;
  relatedSkills: string[];
}

export type LearningActivityType =
  | 'workshop'
  | 'training'
  | 'self_learning'
  | 'hackathon'
  | 'other';

export interface LearningActivityEntry {
  id: string;
  type: LearningActivityType;
  title: string;
  providerOrPlatform: string;
  description: string;
  dateOrPeriod: string;
  technologiesOrSkills: string[];
}

export interface CareerInterests {
  desiredRoles: string[];
  preferredDomains: string[];
  skillsToDevelop: string[];
}

export interface EmployeeProfile {
  basicInfo: BasicInfo;
  workExperience: WorkExperienceEntry[];
  projects: ProjectEntry[];
  learning: LearningEntry[];
  certifications: CertificationEntry[];
  learningActivities: LearningActivityEntry[];
  careerInterests: CareerInterests;
  lastUpdated: string;
}

export interface SkillAnalysisResult {
  employeeId: string;
  employeeName: string;
  analyzedAt: string;
  totalCapabilitiesIdentified: number;
  skills: SkillProfileItem[];
  summaryNote: string;
}

export type EmployeeRoute =
  | '/login'
  | '/signup'
  | '/employee/dashboard'
  | '/employee/profile'
  | '/employee/skills'
  | '/employee/evidence'
  | '/employee/validation'
  | '/employee/interview'
  | '/employee/opportunities'
  | '/employee/roadmap';

export type HRRoute =
  | '/hr/dashboard'
  | '/hr/talent'
  | '/hr/roles'
  | '/hr/roles/create'
  | '/hr/talent-search'
  | '/hr/talent-radar'
  | '/hr/scenario-simulator';

export type AppRoute = EmployeeRoute | HRRoute | string;


export interface InternalRoleOpportunity {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  evidenceStrength: 'Strong supporting evidence' | 'Moderate supporting evidence' | 'Emerging evidence' | 'Insufficient evidence';
  supportingEvidence: string[];
  developmentAreas: string[];
  matchedCapabilities: string[];
}

export interface SkillGapItem {
  skillName: string;
  requiredForRole: string;
  currentEvidenceLevel: string;
  targetEvidenceLevel: string;
  recommendedAction: string;
}

export interface CareerRoadmapItem {
  id: string;
  objective: string;
  targetRole: string;
  whyItMatters: string;
  action: string;
  expectedEvidence: string;
  status: 'In Progress' | 'Planned' | 'Action Needed' | 'Completed';
  relatedCapability: string;
}

export const EMPTY_EMPLOYEE_PROFILE: EmployeeProfile = {
  basicInfo: {
    fullName: '',
    currentRole: '',
    department: '',
    yearsOfExperience: 0,
    careerInterestsSummary: '',
    email: '',
    location: '',
  },
  workExperience: [],
  projects: [],
  learning: [],
  certifications: [],
  learningActivities: [],
  careerInterests: {
    desiredRoles: [],
    preferredDomains: [],
    skillsToDevelop: [],
  },
  lastUpdated: '',
};

export const EMPTY_SKILL_ANALYSIS: SkillAnalysisResult = {
  employeeId: '',
  employeeName: '',
  analyzedAt: '',
  totalCapabilitiesIdentified: 0,
  skills: [],
  summaryNote: 'No capability analysis run yet. Add your professional experience or learning evidence to begin.',
};
