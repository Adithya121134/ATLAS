import { CareerIntelligenceService } from '../careerIntelligenceService';
import { DecisionAgentService } from '../agents/decisionAgent';
import { ExplanationAgentService } from '../agents/explanationAgent';
import { CanonicalRole } from '../../../types/canonical';
import { EmployeeProfile, SkillProfileItem } from '../../../types/employee';
import { DecisionAgentOutput, ExplanationAgentOutput } from '../../../types/career';

/**
 * Controlled Test Harness for Vishnu's Career Intelligence Orchestrator (Phase 4).
 */
export async function runOrchestratorControlledTests(): Promise<{
  total: number;
  passed: number;
  results: { testName: string; passed: boolean; message: string }[];
}> {
  const results: { testName: string; passed: boolean; message: string }[] = [];

  const mockRole: CanonicalRole = {
    id: 'role-platform-lead',
    title: 'Lead Platform Engineer',
    department: 'Platform Architecture',
    location: 'Hybrid',
    description: 'Lead enterprise Kubernetes and cloud platform engineering.',
    requiredSkills: ['Cloud Architecture', 'Kubernetes', 'Distributed Systems'],
    preferredSkills: ['Terraform', 'Kafka'],
    minExperienceYears: 5,
    status: 'open',
    createdDate: '2026-09-01',
  };

  const mockProfile: EmployeeProfile = {
    basicInfo: {
      fullName: 'Alex Vance',
      currentRole: 'Senior Platform Engineer',
      department: 'Platform Architecture',
      yearsOfExperience: 6,
      careerInterestsSummary: 'Platform engineering leadership',
    },
    workExperience: [
      {
        id: 'we-platform-1',
        company: 'Cloud Corp',
        role: 'Senior Platform Engineer',
        startDate: '2022',
        endDate: 'Present',
        isCurrent: true,
        responsibilities: 'Engineered Kubernetes infrastructure and cloud architecture.',
        achievements: '99.99% availability.',
        technologies: ['Kubernetes', 'Cloud Architecture', 'AWS'],
      },
    ],
    projects: [
      {
        id: 'proj-dist-sys',
        projectName: 'Event Streaming Backbone',
        description: 'Built high-throughput distributed pipeline.',
        employeeContribution: 'Designed partitioning strategy.',
        outcomeAchievement: 'Reduced latency 40%.',
        technologies: ['Distributed Systems', 'Kafka'],
      },
    ],
    learning: [],
    certifications: [],
    learningActivities: [],
    careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
    lastUpdated: new Date().toISOString(),
  };

  const validDecision: DecisionAgentOutput = {
    decision: {
      roleId: mockRole.id,
      roleTitle: mockRole.title,
      isRoleRelevant: true,
      readinessTier: 'strongly_aligned',
      coreAlignmentSummary: 'Direct track record in Kubernetes and distributed systems.',
    },
    capabilityAlignments: [
      {
        capabilityName: 'Kubernetes',
        alignmentType: 'required',
        validationStatus: 'experience_based',
        evidenceIds: ['we-platform-1'],
        evidenceSufficiency: 'sufficient_production_evidence',
        reason: 'Direct production experience.',
      },
      {
        capabilityName: 'Distributed Systems',
        alignmentType: 'required',
        validationStatus: 'outcome_verified',
        evidenceIds: ['proj-dist-sys'],
        evidenceSufficiency: 'sufficient_production_evidence',
        reason: 'Verified project deliverable.',
      },
    ],
    evidenceGaps: [],
    transferableCapabilities: [],
    developmentAreas: [],
    recommendedActions: [
      {
        id: 'act-lead-arch',
        actionTitle: 'Lead Enterprise Architecture Review',
        purpose: 'Demonstrate leadership scope.',
        expectedEvidenceType: 'project',
        category: 'architecture_review',
        targetCapability: 'Cloud Architecture',
      },
    ],
    roadmapMilestones: [
      {
        id: 'ms-lead-1',
        stepOrder: 1,
        phase: 'evidence_building',
        title: 'Platform Architecture Leadership',
        targetCapability: 'Cloud Architecture',
        gapAddressed: 'Leadership scope demonstration',
        milestoneObjective: 'Lead cross-functional architectural review',
        expectedEvidenceType: 'project',
        verificationCondition: 'Documented architecture review sign-off',
        actionIds: ['act-lead-arch'],
        expectedDeliverables: ['Architecture Decision Record'],
        status: 'action_needed',
      },
    ],
    nextBestAction: {
      actionId: 'act-lead-arch',
      actionTitle: 'Lead Enterprise Architecture Review',
      targetCapability: 'Cloud Architecture',
      expectedEvidenceType: 'project',
      reason: 'Solidify lead scope for this role.',
    },
  };

  const validExplanation: ExplanationAgentOutput = {
    whyRoleAppears: {
      summaryText: 'Matched based on verified cloud and distributed systems capabilities.',
      referencedEvidenceIds: ['we-platform-1', 'proj-dist-sys'],
    },
    capabilityExplanations: [
      {
        capabilityName: 'Kubernetes',
        explanationText: 'Your production experience at Cloud Corp demonstrates Kubernetes proficiency.',
        nature: 'direct_evidence',
        referencedEvidenceIds: ['we-platform-1'],
      },
    ],
    gapExplanations: [],
    transferableExplanations: [],
    nextActionExplanation: {
      actionTitle: 'Lead Enterprise Architecture Review',
      explanationText: 'Demonstrate leadership scope.',
      expectedCareerOutcome: 'Produces verified architecture review evidence.',
    },
    roadmapNarrative: [
      {
        milestoneId: 'ms-lead-1',
        title: 'Platform Architecture Leadership',
        rationaleText: 'Establishes lead-level architecture evidence.',
      },
    ],
  };

  // -------------------------------------------------------------------------
  // TEST 1: Valid employee + valid role
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: true, decision: validDecision }),
    };
    const mockExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({ success: true, explanation: validExplanation }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, mockExplanationAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const passed =
      result.status === 'ready' &&
      result.decision?.decision.readinessTier === 'strongly_aligned' &&
      result.roleMatchResult !== undefined &&
      result.skillGapResult !== undefined &&
      result.careerRoadmapResult !== undefined;

    results.push({
      testName: 'TEST 1: Valid employee + valid role returns ready status',
      passed,
      message: passed ? 'Successfully orchestrated full ready evaluation.' : `Status was ${result.status}`,
    });
  }

  // -------------------------------------------------------------------------
  // TEST 2: No employee found
  // -------------------------------------------------------------------------
  {
    const orchestrator = new CareerIntelligenceService();
    const result = await orchestrator.evaluateRole('non-existent-emp-999', mockRole.id, {
      roleOverride: mockRole,
    });

    const passed = Boolean(result.status === 'unavailable' && result.error?.includes('not found'));
    results.push({
      testName: 'TEST 2: No employee found returns unavailable status',
      passed,
      message: passed ? 'Handled missing employee gracefully without fabricating data.' : 'Failed to flag missing employee.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 3: No role found
  // -------------------------------------------------------------------------
  {
    const orchestrator = new CareerIntelligenceService();
    const result = await orchestrator.evaluateRole('emp-alex', 'non-existent-role-999', {
      profileOverride: mockProfile,
    });

    const passed = Boolean(result.status === 'unavailable' && result.error?.includes('not found'));
    results.push({
      testName: 'TEST 3: No role found returns unavailable status',
      passed,
      message: passed ? 'Handled missing role gracefully without fabricating data.' : 'Failed to flag missing role.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 4: Decision Agent unavailable
  // -------------------------------------------------------------------------
  {
    const failingDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({
        success: false,
        isDegraded: true,
        error: 'AI Decision Agent service is unreachable.',
      }),
    };
    const orchestrator = new CareerIntelligenceService(failingDecisionAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const passed =
      result.status === 'unavailable' &&
      result.metadata.isDegraded === true &&
      result.decision === undefined;

    results.push({
      testName: 'TEST 4: Decision Agent unavailable returns safe degraded state',
      passed,
      message: passed ? 'Safe degraded state returned without inventing fake readiness.' : 'Failed to handle Decision Agent outage.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 5: Explanation Agent unavailable triggers safe deterministic fallback
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: true, decision: validDecision }),
    };
    const failingExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({
        success: false,
        isDegraded: true,
        error: 'Explanation Agent offline.',
      }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, failingExplanationAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const passed =
      result.status === 'ready' &&
      result.explanation !== undefined &&
      result.explanation.whyRoleAppears.summaryText.length > 0;

    results.push({
      testName: 'TEST 5: Explanation Agent unavailable triggers safe deterministic fallback',
      passed,
      message: passed ? 'Deterministic fallback preserved Decision Agent outcome.' : 'Failed to generate fallback explanation.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 6: Invalid Decision output rejected
  // -------------------------------------------------------------------------
  {
    const invalidDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({
        success: false,
        error: 'Validation error: Hallucinated evidence ID.',
      }),
    };

    const orchestrator = new CareerIntelligenceService(invalidDecisionAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const passed = result.status === 'unavailable' && result.decision === undefined;
    results.push({
      testName: 'TEST 6: Invalid Decision output rejected safely',
      passed,
      message: passed ? 'Invalid decision output rejected without corrupting data.' : 'Failed to reject invalid decision.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 7: Invalid Explanation output triggers safe fallback
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: true, decision: validDecision }),
    };
    const invalidExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({
        success: true,
        isFallback: true,
      }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, invalidExplanationAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const passed = result.status === 'ready' && result.metadata.isFallbackExplanation === true;
    results.push({
      testName: 'TEST 7: Invalid Explanation output triggers safe fallback',
      passed,
      message: passed ? 'Successfully fell back to deterministic explanation.' : 'Failed to fall back.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 8: Evidence changes between evaluations
  // -------------------------------------------------------------------------
  {
    let callCount = 0;
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => {
        callCount++;
        return { success: true, decision: validDecision };
      },
    };
    const mockExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({ success: true, explanation: validExplanation }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, mockExplanationAgent);
    
    // First evaluation
    await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    // Second evaluation with new evidence (work experience added)
    const updatedProfile: EmployeeProfile = {
      ...mockProfile,
      workExperience: [
        ...mockProfile.workExperience,
        {
          id: 'we-new-cloud-lead',
          company: 'NextGen Tech',
          role: 'Lead Cloud Architect',
          startDate: '2024',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Enterprise cloud strategy',
          achievements: 'Migrated 50 workloads',
          technologies: ['Cloud Architecture', 'Terraform'],
        },
      ],
    };

    await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: updatedProfile,
      roleOverride: mockRole,
    });

    const passed = callCount === 2;
    results.push({
      testName: 'TEST 8: Evidence change triggers fresh evaluation (cache key updated)',
      passed,
      message: passed ? 'Different evidence triggered a fresh evaluation call.' : 'Cache failed to detect evidence change.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 9: Canonical data remains unchanged during evaluation
  // -------------------------------------------------------------------------
  {
    const originalProfileSnapshot = JSON.stringify(mockProfile);
    const originalRoleSnapshot = JSON.stringify(mockRole);

    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: true, decision: validDecision }),
    };
    const mockExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({ success: true, explanation: validExplanation }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, mockExplanationAgent);
    await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const profileUnchanged = JSON.stringify(mockProfile) === originalProfileSnapshot;
    const roleUnchanged = JSON.stringify(mockRole) === originalRoleSnapshot;
    const passed = profileUnchanged && roleUnchanged;

    results.push({
      testName: 'TEST 9: Canonical data remains strictly immutable',
      passed,
      message: passed ? 'Canonical employee and role data were not mutated.' : 'Canonical data was unexpectedly mutated.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 10: No numerical scoring appears anywhere in returned models
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: true, decision: validDecision }),
    };
    const mockExplanationAgent: ExplanationAgentService = {
      generateExplanation: async () => ({ success: true, explanation: validExplanation }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent, mockExplanationAgent);
    const result = await orchestrator.evaluateRole('emp-alex', mockRole.id, {
      profileOverride: mockProfile,
      roleOverride: mockRole,
    });

    const prohibitedKeys = [
      'matchPercentage',
      'readinessPercentage',
      'matchScore',
      'readinessScore',
      'proficiencyScore',
    ];
    const stringified = JSON.stringify(result);
    const hasProhibitedKey = prohibitedKeys.some((k) => stringified.includes(`"${k}"`));
    const passed = !hasProhibitedKey;

    results.push({
      testName: 'TEST 10: Zero prohibited numerical scoring fields in result',
      passed,
      message: passed ? 'Verified 0 prohibited numerical score fields in CareerIntelligenceResult.' : 'Prohibited numerical metric found.',
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    total: results.length,
    passed: passedCount,
    results,
  };
}
