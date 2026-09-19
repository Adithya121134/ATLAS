import {
  DecisionAgentOutput,
  ExplanationAgentOutput,
  RoleMatchResult,
  SkillGapResult,
  CareerRoadmapResult,
  EvidenceReference,
  CapabilityAssessment,
} from '../../types/career';
import { CanonicalRole } from '../../types/canonical';
import { EmployeeProfile, SkillProfileItem } from '../../types/employee';
import { talentStorageService } from '../storage/talentStorageService';
import {
  buildAuthoritativeEvidenceContext,
  AuthoritativeEvidenceIndex,
} from './context/evidenceContextBuilder';
import { decisionAgent, DecisionAgentService } from './agents/decisionAgent';
import { explanationAgent, ExplanationAgentService } from './agents/explanationAgent';
import { generateSafeDeterministicExplanation } from './schemas/careerSchemas';

export type CareerIntelligenceStatus = 'ready' | 'degraded' | 'unavailable';

export interface CareerIntelligenceEvaluationResult {
  status: CareerIntelligenceStatus;
  employeeId: string;
  roleId: string;
  roleTitle: string;
  department: string;
  decision?: DecisionAgentOutput;
  explanation?: ExplanationAgentOutput;
  roleMatchResult?: RoleMatchResult;
  skillGapResult?: SkillGapResult;
  careerRoadmapResult?: CareerRoadmapResult;
  generatedAt: string;
  error?: string;
  metadata: {
    evaluatedEvidenceCount: number;
    isFallbackExplanation: boolean;
    isDegraded: boolean;
    executionTimeMs: number;
  };
}

export class CareerIntelligenceService {
  private decisionAgent: DecisionAgentService;
  private explanationAgent: ExplanationAgentService;
  private cache: Map<string, { result: CareerIntelligenceEvaluationResult; timestamp: number }> =
    new Map();

  constructor(
    customDecisionAgent?: DecisionAgentService,
    customExplanationAgent?: ExplanationAgentService
  ) {
    this.decisionAgent = customDecisionAgent || decisionAgent;
    this.explanationAgent = customExplanationAgent || explanationAgent;
  }

  /**
   * Main evaluation entry point for computing evidence-grounded career intelligence for an employee and target role.
   */
  async evaluateRole(
    employeeId: string,
    roleId: string,
    options?: {
      profileOverride?: EmployeeProfile;
      skillsOverride?: SkillProfileItem[];
      roleOverride?: CanonicalRole;
      forceRefresh?: boolean;
    }
  ): Promise<CareerIntelligenceEvaluationResult> {
    const startTime = Date.now();

    // 1. Resolve canonical employee profile and skills
    let profile: EmployeeProfile | undefined = options?.profileOverride;
    let skills: SkillProfileItem[] = options?.skillsOverride || [];

    if (!profile) {
      const canonicalEmp = talentStorageService.getEmployeeById(employeeId);
      if (canonicalEmp) {
        profile = {
          basicInfo: {
            fullName: canonicalEmp.name,
            email: canonicalEmp.email,
            currentRole: canonicalEmp.currentRole,
            department: canonicalEmp.department,
            yearsOfExperience: canonicalEmp.experienceYears,
            location: canonicalEmp.location,
            careerInterestsSummary: canonicalEmp.bio || '',
          },
          workExperience: canonicalEmp.workExperience || [],
          projects: canonicalEmp.projects || [],
          learning: canonicalEmp.learning || [],
          certifications: canonicalEmp.certifications || [],
          learningActivities: canonicalEmp.learningActivities || [],
          careerInterests: canonicalEmp.careerInterests || {
            desiredRoles: [],
            preferredDomains: [],
            skillsToDevelop: [],
          },
          lastUpdated: canonicalEmp.lastUpdated || new Date().toISOString(),
        };
        skills = canonicalEmp.skills || [];
      }
    }

    if (!profile) {
      return {
        status: 'unavailable',
        employeeId,
        roleId,
        roleTitle: 'Unknown Role',
        department: 'Unknown Department',
        generatedAt: new Date().toISOString(),
        error: `Canonical employee with ID "${employeeId}" not found in platform storage.`,
        metadata: {
          evaluatedEvidenceCount: 0,
          isFallbackExplanation: false,
          isDegraded: true,
          executionTimeMs: Date.now() - startTime,
        },
      };
    }

    // 2. Resolve canonical role
    const role: CanonicalRole | undefined =
      options?.roleOverride || talentStorageService.getRoleById(roleId);

    if (!role) {
      return {
        status: 'unavailable',
        employeeId,
        roleId,
        roleTitle: 'Unknown Role',
        department: 'Unknown Department',
        generatedAt: new Date().toISOString(),
        error: `Canonical role with ID "${roleId}" not found in platform storage.`,
        metadata: {
          evaluatedEvidenceCount: 0,
          isFallbackExplanation: false,
          isDegraded: true,
          executionTimeMs: Date.now() - startTime,
        },
      };
    }

    // 3. Check in-memory cache if not force-refreshed
    const cacheKey = this.computeCacheKey(profile, skills, role);
    if (!options?.forceRefresh) {
      const cached = this.cache.get(cacheKey);
      if (cached && Date.now() - cached.timestamp < 5 * 60 * 1000) {
        return cached.result;
      }
    }

    // 4. Build authoritative evidence context & indices
    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(
      profile,
      skills,
      role
    );

    // 5. Call Decision Agent (Agent 1)
    const decisionRes = await this.decisionAgent.evaluateRoleDecision(
      input,
      evidenceIndex
    );

    // Degraded / Unavailable handling if Decision Agent fails
    if (!decisionRes.success || !decisionRes.decision) {
      const degradedResult: CareerIntelligenceEvaluationResult = {
        status: 'unavailable',
        employeeId,
        roleId,
        roleTitle: role.title,
        department: role.department || 'General',
        generatedAt: new Date().toISOString(),
        error:
          decisionRes.error ||
          'AI Career Intelligence is temporarily unavailable. Your existing evidence and profile remain unchanged.',
        metadata: {
          evaluatedEvidenceCount: evidenceIndex.validIds.size,
          isFallbackExplanation: false,
          isDegraded: true,
          executionTimeMs: Date.now() - startTime,
        },
      };
      return degradedResult;
    }

    const decision = decisionRes.decision;

    // 6. Call Explanation Agent (Agent 2)
    const canonicalIndexSummary: Record<
      string,
      { title: string; type: any; summary: string }
    > = {};
    for (const [id, record] of evidenceIndex.records.entries()) {
      canonicalIndexSummary[id] = {
        title: record.sourceTitle,
        type: record.evidenceType,
        summary: record.summarySnippet,
      };
    }

    const explanationRes = await this.explanationAgent.generateExplanation(
      {
        decision,
        canonicalEvidenceIndex: canonicalIndexSummary,
        roleSummary: {
          title: role.title,
          department: role.department || 'General',
          requiredCapabilities: role.requiredSkills || [],
        },
      },
      evidenceIndex
    );

    // Use returned explanation or fallback
    const explanation: ExplanationAgentOutput =
      explanationRes.explanation ||
      generateSafeDeterministicExplanation(decision, canonicalIndexSummary, {
        title: role.title,
        department: role.department || 'General',
        requiredCapabilities: role.requiredSkills || [],
      });

    const isFallbackExplanation = !!explanationRes.isFallback;

    // 7. Synthesize Unified Models for UI Consumption
    const roleMatchResult = this.synthesizeRoleMatch(
      role,
      decision,
      explanation,
      evidenceIndex
    );
    const skillGapResult = this.synthesizeSkillGap(role, decision, explanation);
    const careerRoadmapResult = this.synthesizeCareerRoadmap(
      role,
      decision,
      explanation
    );

    const fullResult: CareerIntelligenceEvaluationResult = {
      status: 'ready',
      employeeId,
      roleId,
      roleTitle: role.title,
      department: role.department || 'General',
      decision,
      explanation,
      roleMatchResult,
      skillGapResult,
      careerRoadmapResult,
      generatedAt: new Date().toISOString(),
      metadata: {
        evaluatedEvidenceCount: evidenceIndex.validIds.size,
        isFallbackExplanation,
        isDegraded: false,
        executionTimeMs: Date.now() - startTime,
      },
    };

    // Cache the result
    this.cache.set(cacheKey, {
      result: fullResult,
      timestamp: Date.now(),
    });

    return fullResult;
  }

  /**
   * Evaluates all open canonical roles for a given employee in parallel.
   */
  async evaluateAllRoles(
    employeeId: string,
    options?: {
      profileOverride?: EmployeeProfile;
      skillsOverride?: SkillProfileItem[];
    }
  ): Promise<CareerIntelligenceEvaluationResult[]> {
    const roles = talentStorageService.getRoles().filter((r) => r.status === 'open');
    const evaluations = await Promise.all(
      roles.map((role) =>
        this.evaluateRole(employeeId, role.id, {
          profileOverride: options?.profileOverride,
          skillsOverride: options?.skillsOverride,
          roleOverride: role,
        })
      )
    );
    return evaluations;
  }

  /**
   * Invalidate cached career intelligence evaluations (e.g. when evidence changes).
   */
  public invalidateCache(employeeId?: string) {
    if (employeeId) {
      for (const key of this.cache.keys()) {
        if (key.startsWith(`${employeeId}:`)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  // -------------------------------------------------------------
  // SYNTHESIZERS (Non-destructive mapping from AI output to UI models)
  // -------------------------------------------------------------

  private synthesizeRoleMatch(
    role: CanonicalRole,
    decision: DecisionAgentOutput,
    explanation: ExplanationAgentOutput,
    evidenceIndex: AuthoritativeEvidenceIndex
  ): RoleMatchResult {
    const capabilities: CapabilityAssessment[] = decision.capabilityAlignments.map(
      (align) => {
        const supportingEvidence: EvidenceReference[] = align.evidenceIds
          .map((id) => evidenceIndex.records.get(id))
          .filter((ref): ref is EvidenceReference => !!ref);

        return {
          capabilityName: align.capabilityName,
          alignmentType: align.alignmentType,
          validationStatus: align.validationStatus,
          supportingEvidence,
          assessmentRationale: align.reason,
          evidenceSufficiency: align.evidenceSufficiency,
        };
      }
    );

    return {
      roleId: role.id,
      roleTitle: role.title,
      department: role.department,
      location: role.location,
      description: role.description,
      readinessTier: decision.decision.readinessTier,
      isRelevant: decision.decision.isRoleRelevant,
      capabilities,
      transferableCapabilities: decision.transferableCapabilities.map((t) => ({
        targetCapability: t.targetCapability,
        sourceCapability: t.sourceCapability,
        sourceEvidenceIds: t.sourceEvidenceIds,
        transferReasoning: t.reason,
        nature: 'inferred_transferable',
      })),
      evidenceGaps: decision.evidenceGaps,
      developmentActions: decision.recommendedActions,
      nextBestAction: {
        actionTitle: decision.nextBestAction.actionTitle,
        targetCapability: decision.nextBestAction.targetCapability,
        expectedEvidenceType: decision.nextBestAction.expectedEvidenceType,
        explanation: explanation.nextActionExplanation.explanationText,
      },
      whyThisRoleAppears: explanation.whyRoleAppears.summaryText,
      supportingEvidenceSummary: explanation.whyRoleAppears.referencedEvidenceIds
        .map((id) => evidenceIndex.records.get(id)?.sourceTitle)
        .filter((title): title is string => !!title),
    };
  }

  private synthesizeSkillGap(
    role: CanonicalRole,
    decision: DecisionAgentOutput,
    explanation: ExplanationAgentOutput
  ): SkillGapResult {
    const criticalGaps = decision.evidenceGaps.map((gap) => {
      const matchingAction =
        decision.recommendedActions.find(
          (a) =>
            a.targetCapability.toLowerCase() === gap.capabilityName.toLowerCase()
        ) || decision.recommendedActions[0];

      const gapExpl =
        explanation.gapExplanations.find(
          (g) =>
            g.capabilityName.toLowerCase() === gap.capabilityName.toLowerCase()
        )?.explanationText || `Evidence gap identified: ${gap.reason}`;

      return {
        capabilityName: gap.capabilityName,
        gapNature: gap.gapNature,
        currentEvidenceState: 'No verified production deliverable recorded',
        requiredEvidenceState: `Verified ${gap.missingEvidenceType.replace('_', ' ')} deliverable`,
        explanation: gapExpl,
        recommendedAction: matchingAction,
      };
    });

    return {
      targetRoleTitle: role.title,
      totalRequiredCapabilities: (role.requiredSkills || []).length,
      verifiedCapabilitiesCount: decision.capabilityAlignments.filter(
        (c) => c.evidenceSufficiency === 'sufficient_production_evidence'
      ).length,
      gapsCount: decision.evidenceGaps.length,
      criticalGaps,
      transferableStrengths: decision.transferableCapabilities.map((t) => ({
        targetCapability: t.targetCapability,
        sourceCapability: t.sourceCapability,
        sourceEvidenceIds: t.sourceEvidenceIds,
        transferReasoning: t.reason,
        nature: 'inferred_transferable',
      })),
    };
  }

  private synthesizeCareerRoadmap(
    role: CanonicalRole,
    decision: DecisionAgentOutput,
    explanation: ExplanationAgentOutput
  ): CareerRoadmapResult {
    const milestones = decision.roadmapMilestones.map((ms) => {
      const msNarrative =
        explanation.roadmapNarrative?.find((r) => r.milestoneId === ms.id)
          ?.rationaleText ||
        `Objective: ${ms.milestoneObjective || ms.title}. Verification: ${ms.verificationCondition || 'Deliverable outcome verification'}.`;

      const actions = decision.recommendedActions.filter((a) =>
        ms.actionIds?.includes(a.id)
      );

      return {
        id: ms.id,
        stepOrder: ms.stepOrder,
        phase: ms.phase,
        title: ms.title,
        targetCapability: ms.targetCapability,
        gapAddressed: ms.gapAddressed,
        milestoneObjective: ms.milestoneObjective,
        expectedEvidenceType: ms.expectedEvidenceType,
        verificationCondition: ms.verificationCondition,
        actions,
        expectedDeliverables: ms.expectedDeliverables || [],
        status: ms.status,
        explanation: msNarrative,
      };
    });

    return {
      targetRole: role.title,
      generatedAt: new Date().toISOString(),
      readinessTier: decision.decision.readinessTier,
      milestones,
      nextBestAction: {
        actionTitle: decision.nextBestAction.actionTitle,
        purpose: decision.nextBestAction.reason,
        targetCapability: decision.nextBestAction.targetCapability,
        expectedEvidenceType: decision.nextBestAction.expectedEvidenceType,
        explanation: explanation.nextActionExplanation.explanationText,
      },
      narrativeOverview: explanation.whyRoleAppears.summaryText,
    };
  }

  private computeCacheKey(
    profile: EmployeeProfile,
    skills: SkillProfileItem[],
    role: CanonicalRole
  ): string {
    const skillsHash = skills
      .map((s) => `${s.name}:${s.validationStatus}:${s.evidence.length}`)
      .join('|');
    const profileHash = `${profile.basicInfo.fullName}-${profile.workExperience.length}-${profile.projects.length}-${profile.learning.length}-${profile.certifications.length}-${skillsHash}`;
    const roleHash = `${role.id}-${role.requiredSkills?.join(',') || ''}`;
    return `${profile.basicInfo.fullName || 'emp'}:${role.id}:${profileHash}:${roleHash}`;
  }
}

export const careerIntelligenceService = new CareerIntelligenceService();
