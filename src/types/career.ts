import {
  CanonicalEmployee,
  CanonicalRole,
  CapabilityType,
} from './canonical';
import {
  EvidenceType,
  ValidationStatus,
  SkillCategory,
  EmployeeProfile,
  SkillProfileItem,
} from './employee';

// ============================================================
// VISHNU CAREER INTELLIGENCE MODULE — CORE CONTRACTS
// ============================================================

/**
 * Verifiable reference to a specific canonical evidence record in the employee's profile.
 */
export interface EvidenceReference {
  /** Unique ID of the canonical source (e.g., project ID, work experience ID, cert ID, course ID, activity ID) */
  evidenceId: string;
  /** Categorized evidence type */
  evidenceType: EvidenceType;
  /** Human-readable title of the verified artifact */
  sourceTitle: string;
  /** Specific extract or deliverable outcome demonstrating the capability */
  summarySnippet: string;
  /** Date or period associated with this evidence */
  dateOrPeriod?: string;
  /** Whether this evidence is directly observed (canonical) or referenced in inference */
  nature: 'direct_evidence' | 'inferred_transferable';
}

/**
 * Detailed capability alignment against a role requirement or domain competency.
 */
export interface CapabilityAssessment {
  /** Name of the capability / skill */
  capabilityName: string;
  /** How this capability relates to the evaluated role ('required' | 'preferred' | 'transferable' | 'emerging') */
  alignmentType: 'required' | 'preferred' | 'transferable' | 'emerging';
  /** Canonical validation status */
  validationStatus: ValidationStatus;
  /** List of verified evidence references supporting this capability */
  supportingEvidence: EvidenceReference[];
  /** Qualitative assessment of why this capability is grounded or needs further practical depth */
  assessmentRationale: string;
  /** Whether practical production evidence is present vs. learning/coursework only */
  evidenceSufficiency: 'sufficient_production_evidence' | 'learning_exposure_only' | 'no_evidence_recorded';
}

/**
 * Transferable capability discovered through cross-domain inference.
 * Explicitly marked as inferred so it is NEVER conflated with directly verified evidence.
 */
export interface TransferableCapability {
  /** Target capability needed for the role */
  targetCapability: string;
  /** Source capability or domain from which the strength transfers */
  sourceCapability: string;
  /** Verified evidence IDs from the source capability */
  sourceEvidenceIds: string[];
  /** Concrete reasoning explaining why this capability transfers */
  transferReasoning: string;
  /** Explicit classification marker */
  nature: 'inferred_transferable';
}

/**
 * Evidence-building action recommended to bridge a verified capability or evidence gap.
 */
export interface DevelopmentAction {
  /** Unique ID for the action */
  id: string;
  /** Short action title */
  actionTitle: string;
  /** Deep purpose explaining how this action generates tangible career evidence */
  purpose: string;
  /** What type of evidence this action is expected to produce upon completion */
  expectedEvidenceType: EvidenceType;
  /** Concrete action category */
  category:
    | 'internal_project'
    | 'validation_lab_assessment'
    | 'course_credential'
    | 'architecture_review'
    | 'mentorship_or_shadowing'
    | 'cross_functional_assignment';
  /** Target capability addressed */
  targetCapability: string;
  /** Optional AI-generated estimate label (never an organizational duration commitment) */
  aiEstimatedGuidance?: string;
}

/**
 * Sequential milestone in the dynamic career roadmap.
 * Replaces future-state readiness claims with concrete gap objectives and verification conditions.
 */
export interface CareerMilestone {
  /** Sequential identifier (e.g., 'milestone-1') */
  id: string;
  /** Milestone sequence order (1, 2, 3...) */
  stepOrder: number;
  /** Phase label (e.g. 'foundation', 'evidence_building', 'validation', 'mobility') */
  phase: 'foundation' | 'evidence_building' | 'validation' | 'mobility';
  /** Title of the milestone */
  title: string;
  /** Target capability being addressed */
  targetCapability: string;
  /** Specific evidence or capability gap being addressed */
  gapAddressed: string;
  /** Core milestone objective to be achieved */
  milestoneObjective: string;
  /** Concrete development actions in this milestone */
  actions: DevelopmentAction[];
  /** Expected verified evidence type resulting from this milestone */
  expectedEvidenceType: EvidenceType;
  /** Specific verification condition required to complete this milestone */
  verificationCondition: string;
  /** Expected deliverables or artifacts */
  expectedDeliverables: string[];
  /** Current execution status */
  status: 'completed' | 'in_progress' | 'planned' | 'action_needed';
}

// ============================================================
// AGENT 1: DECISION AGENT CONTRACTS
// ============================================================

/**
 * Structured context payload provided to the Decision Agent.
 * Only contains authorized, relevant canonical facts (privacy & token controlled).
 */
export interface DecisionAgentInput {
  employeeContext: {
    employeeId: string;
    fullName: string;
    currentRole: string;
    department: string;
    yearsOfExperience: number;
    careerInterests: {
      desiredRoles: string[];
      preferredDomains: string[];
      skillsToDevelop: string[];
      summary: string;
    };
    skills: SkillProfileItem[];
    evidenceInventory: {
      workExperience: {
        id: string;
        company: string;
        role: string;
        technologies: string[];
        responsibilities: string;
        achievements: string;
        dateRange: string;
      }[];
      projects: {
        id: string;
        projectName: string;
        contribution: string;
        technologies: string[];
        outcome: string;
      }[];
      learning: {
        id: string;
        courseName: string;
        provider: string;
        topics: string[];
        completionDate: string;
      }[];
      certifications: {
        id: string;
        name: string;
        issuer: string;
        skills: string[];
        issueDate: string;
      }[];
      activities: {
        id: string;
        title: string;
        type: string;
        skills: string[];
      }[];
    };
  };
  roleContext: {
    roleId: string;
    title: string;
    department: string;
    location: string;
    description: string;
    requiredCapabilities: string[];
    preferredCapabilities: string[];
    minExperienceYears: number;
  };
  careerContext: {
    activeTargetRole?: string;
    completedMilestoneIds?: string[];
    priorGaps?: string[];
  };
}

/**
 * Qualitative overall readiness classification.
 * Strictly qualitative — zero arbitrary percentages.
 */
export type OverallReadinessTier =
  | 'strongly_aligned'
  | 'aligned_with_development_areas'
  | 'transferable_with_evidence_gaps'
  | 'exploratory_trajectory';

/**
 * Strict structured decision output produced by the Decision Agent.
 */
export interface DecisionAgentOutput {
  decision: {
    roleId: string;
    roleTitle: string;
    isRoleRelevant: boolean;
    readinessTier: OverallReadinessTier;
    coreAlignmentSummary: string;
  };
  capabilityAlignments: {
    capabilityName: string;
    alignmentType: 'required' | 'preferred';
    validationStatus: ValidationStatus;
    evidenceIds: string[];
    evidenceSufficiency: 'sufficient_production_evidence' | 'learning_exposure_only' | 'no_evidence_recorded';
    reason: string;
  }[];
  evidenceGaps: {
    capabilityName: string;
    gapNature: 'missing_capability' | 'missing_production_evidence' | 'outdated_evidence';
    reason: string;
    missingEvidenceType: EvidenceType;
  }[];
  transferableCapabilities: {
    targetCapability: string;
    sourceCapability: string;
    sourceEvidenceIds: string[];
    reason: string;
    nature: 'inferred_transferable';
  }[];
  developmentAreas: {
    capabilityName: string;
    priority: 'immediate' | 'medium_term' | 'elective';
    reason: string;
    recommendedActionTitles: string[];
  }[];
  recommendedActions: {
    id: string;
    actionTitle: string;
    purpose: string;
    expectedEvidenceType: EvidenceType;
    category: DevelopmentAction['category'];
    targetCapability: string;
  }[];
  roadmapMilestones: {
    id: string;
    stepOrder: number;
    phase: 'foundation' | 'evidence_building' | 'validation' | 'mobility';
    title: string;
    targetCapability: string;
    gapAddressed: string;
    milestoneObjective: string;
    expectedEvidenceType: EvidenceType;
    verificationCondition: string;
    actionIds: string[];
    expectedDeliverables: string[];
    status: 'completed' | 'in_progress' | 'planned' | 'action_needed';
  }[];
  nextBestAction: {
    actionId: string;
    actionTitle: string;
    targetCapability: string;
    expectedEvidenceType: EvidenceType;
    reason: string;
  };
}

// ============================================================
// AGENT 2: EXPLANATION AGENT CONTRACTS
// ============================================================

/**
 * Input payload provided to the Explanation Agent.
 * Receives ONLY canonical facts + Decision Agent structured output.
 */
export interface ExplanationAgentInput {
  decision: DecisionAgentOutput;
  canonicalEvidenceIndex: Record<string, { title: string; type: EvidenceType; summary: string }>;
  roleSummary: {
    title: string;
    department: string;
    requiredCapabilities: string[];
  };
}

/**
 * Concise, human-readable explanations synthesized by the Explanation Agent.
 */
export interface ExplanationAgentOutput {
  /** Clear summary of why this role was matched to the candidate */
  whyRoleAppears: {
    summaryText: string;
    referencedEvidenceIds: string[];
  };
  /** Explanations per capability alignment */
  capabilityExplanations: {
    capabilityName: string;
    explanationText: string;
    nature: 'direct_evidence' | 'inferred_transferable';
    referencedEvidenceIds: string[];
  }[];
  /** Explanations for each identified evidence or capability gap */
  gapExplanations: {
    capabilityName: string;
    explanationText: string;
    whyEvidenceIsMissing: string;
  }[];
  /** Narrative explaining how transferable strengths apply to the target role */
  transferableExplanations: {
    targetCapability: string;
    explanationText: string;
    sourceCapability: string;
    nature: 'inferred_transferable';
    referencedEvidenceIds: string[];
  }[];
  /** Clear explanation of the recommended next best action */
  nextActionExplanation: {
    actionTitle: string;
    explanationText: string;
    expectedCareerOutcome: string;
  };
  /** Roadmap narrative explaining progression rationale */
  roadmapNarrative: {
    milestoneId: string;
    title: string;
    rationaleText: string;
  }[];
}

// ============================================================
// UNIFIED USER-FACING CAREER INTELLIGENCE RESULTS
// ============================================================

/**
 * Full Role Match result combining Decision Agent intelligence & Explanation Agent narrative.
 */
export interface RoleMatchResult {
  roleId: string;
  roleTitle: string;
  department: string;
  location: string;
  description: string;
  readinessTier: OverallReadinessTier;
  isRelevant: boolean;

  // Evidence-grounded alignment breakdown
  capabilities: CapabilityAssessment[];
  transferableCapabilities: TransferableCapability[];
  evidenceGaps: {
    capabilityName: string;
    gapNature: 'missing_capability' | 'missing_production_evidence' | 'outdated_evidence';
    reason: string;
    missingEvidenceType: EvidenceType;
  }[];

  // Actionable development
  developmentActions: DevelopmentAction[];
  nextBestAction: {
    actionTitle: string;
    targetCapability: string;
    expectedEvidenceType: EvidenceType;
    explanation: string;
  };

  // Grounded narratives
  whyThisRoleAppears: string;
  supportingEvidenceSummary: string[];
}

/**
 * Skill Gap Intelligence Result for a target role or organization trajectory.
 */
export interface SkillGapResult {
  targetRoleTitle: string;
  totalRequiredCapabilities: number;
  verifiedCapabilitiesCount: number;
  gapsCount: number;
  criticalGaps: {
    capabilityName: string;
    gapNature: 'missing_capability' | 'missing_production_evidence' | 'outdated_evidence';
    currentEvidenceState: string;
    requiredEvidenceState: string;
    explanation: string;
    recommendedAction: DevelopmentAction;
  }[];
  transferableStrengths: TransferableCapability[];
}

/**
 * Career Roadmap Result for an employee's target trajectory.
 */
export interface CareerRoadmapResult {
  targetRole: string;
  generatedAt: string;
  readinessTier: OverallReadinessTier;
  milestones: (CareerMilestone & { explanation: string })[];
  nextBestAction: {
    actionTitle: string;
    purpose: string;
    targetCapability: string;
    expectedEvidenceType: EvidenceType;
    explanation: string;
  };
  narrativeOverview: string;
}

/**
 * Complete Career Intelligence Package.
 */
export interface CareerIntelligenceResult {
  employeeId: string;
  evaluatedAt: string;
  targetRoleMatches: RoleMatchResult[];
  activeSkillGaps: SkillGapResult[];
  careerRoadmap: CareerRoadmapResult | null;
  agentTelemetry: {
    decisionAgentModel: string;
    explanationAgentModel: string;
    latencyMs: number;
    validatedEvidenceCount: number;
    inferredTransferableCount: number;
    isDegradedFallback: boolean;
  };
}
