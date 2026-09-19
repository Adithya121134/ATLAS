export interface EmployeeProfile {
  id: string;
  name: string;
  currentRole: {
    title: string;
    department: string;
    level: string;
    tenureYears: number;
    summary: string;
  };
  workExperience: Array<{
    company: string;
    role: string;
    duration: string;
    responsibilities: string[];
    quantifiedImpact: string[];
  }>;
  projects: Array<{
    name: string;
    role: string;
    technologies: string[];
    description: string;
    scaleAndComplexity: string;
    businessOutcome: string;
  }>;
  achievements: string[];
  certifications: Array<{
    name: string;
    issuer: string;
    year: number;
  }>;
  courses: Array<{
    title: string;
    provider: string;
    completionYear: number;
    keyTopics: string[];
  }>;
  learningActivities: Array<{
    activity: string;
    description: string;
  }>;
  careerInterests: {
    targetDirections: string[];
    aspirationalAreas: string[];
    preferredLearningDomains: string[];
  };
}

export interface ExplicitTechnicalSkill {
  skill: string;
  category: string;
  proficiencyScore: number; // 0 - 100 AI-estimated evidence/proficiency score
  evidence: string; // direct reference from employee data
  isExplicit: true;
}

export interface DomainSkill {
  skill: string;
  domainArea: string;
  proficiencyScore: number; // 0 - 100 AI-estimated evidence/proficiency score
  evidence: string; // direct evidence from projects/achievements
  isExplicit: true;
}

export interface HiddenInferredSkill {
  skill: string;
  category: string;
  proficiencyScore: number; // 0 - 100 AI-estimated evidence/proficiency score
  confidenceScore: number; // 0 - 100
  evidence: string; // concrete work evidence
  inferenceRationale: string; // short evidence-based reasoning
  isExplicit: false;
}

export interface TransferableSkill {
  skill: string;
  category: string;
  proficiencyScore: number; // 0 - 100 AI-estimated evidence/proficiency score
  evidence: string; // evidence from employee experience
  isExplicit: boolean;
}

export interface EmployeeStrength {
  strength: string;
  evidenceBasedExplanation: string;
  demonstratedImpact: string;
}

export interface PotentialFutureCapability {
  capability: string;
  readinessScore: number; // 0 - 100 AI-estimated readiness signal, not an employment decision
  growthVector: string; // connecting current skills, learning, and interests
  evidenceBasis: string;
}

export interface TalentIntelligenceResult {
  employeeSummary: {
    analyzedRole: string;
    experienceLevel: string;
    primaryDomain: string;
    totalEvidencePointsAnalyzed: number;
  };
  explicitTechnicalSkills: ExplicitTechnicalSkill[];
  domainSkills: DomainSkill[];
  hiddenSkillsInferred: HiddenInferredSkill[];
  transferableSkills: TransferableSkill[];
  employeeStrengths: EmployeeStrength[];
  potentialFutureCapabilities: PotentialFutureCapability[];
  complianceNotice: string;
  generatedAt: string;
  analysisMode?: 'gemini' | 'fallback';
  model?: string | null;
  fallbackReason?: string;
}
