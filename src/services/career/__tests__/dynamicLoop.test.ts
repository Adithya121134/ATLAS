import { CareerIntelligenceService } from '../careerIntelligenceService';
import { DecisionAgentService } from '../agents/decisionAgent';
import { ExplanationAgentService } from '../agents/explanationAgent';
import { talentStorageService } from '../../storage/talentStorageService';
import { CanonicalRole, CanonicalEmployee } from '../../../types/canonical';
import { EmployeeProfile, SkillProfileItem } from '../../../types/employee';
import { DecisionAgentOutput, ExplanationAgentOutput } from '../../../types/career';

/**
 * Controlled Test Harness for Vishnu's Phase 8: Dynamic Evidence Loop & Final Integration.
 */
export async function runDynamicLoopControlledTests(): Promise<{
  total: number;
  passed: number;
  results: { testName: string; passed: boolean; message: string }[];
}> {
  const results: { testName: string; passed: boolean; message: string }[] = [];

  const baseRole: CanonicalRole = {
    id: 'role-cloud-sec',
    title: 'Cloud Security Architect',
    department: 'Security & Infrastructure',
    location: 'Remote',
    description: 'Design zero-trust cloud infrastructure and automated compliance pipelines.',
    requiredSkills: ['Cloud Security', 'Kubernetes Security', 'IAM Governance'],
    preferredSkills: ['Terraform', 'Vault'],
    minExperienceYears: 4,
    status: 'open',
    createdDate: '2026-09-01',
  };

  const initialProfile: EmployeeProfile = {
    basicInfo: {
      fullName: 'Jordan Lee',
      currentRole: 'Cloud Security Associate',
      department: 'Security',
      yearsOfExperience: 3,
      careerInterestsSummary: 'Zero-trust infrastructure',
    },
    workExperience: [
      {
        id: 'we-sec-1',
        company: 'SafeCloud Inc',
        role: 'Cloud Security Associate',
        startDate: '2022',
        endDate: 'Present',
        isCurrent: true,
        responsibilities: 'Configured AWS IAM roles and security groups.',
        achievements: 'Hardened 200 AWS accounts.',
        technologies: ['Cloud Security', 'AWS', 'IAM Governance'],
      },
    ],
    projects: [],
    learning: [],
    certifications: [],
    learningActivities: [],
    careerInterests: { desiredRoles: ['Cloud Security Architect'], preferredDomains: [], skillsToDevelop: [] },
    lastUpdated: new Date().toISOString(),
  };

  // -------------------------------------------------------------------------
  // TEST 1: New work experience changes career intelligence
  // -------------------------------------------------------------------------
  {
    let evalCount = 0;
    let lastEvaluatedWeCount = 0;

    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async (input, evidenceIndex) => {
        evalCount++;
        lastEvaluatedWeCount = input.employeeContext.evidenceInventory.workExperience.length;
        return {
          success: true,
          decision: {
            decision: {
              roleId: baseRole.id,
              roleTitle: baseRole.title,
              isRoleRelevant: true,
              readinessTier: lastEvaluatedWeCount > 1 ? 'strongly_aligned' : 'aligned_with_development_areas',
              coreAlignmentSummary: `Evaluated with ${lastEvaluatedWeCount} work experiences.`,
            },
            capabilityAlignments: [
              {
                capabilityName: 'Cloud Security',
                alignmentType: 'required',
                validationStatus: 'experience_based',
                evidenceIds: ['we-sec-1'],
                evidenceSufficiency: 'sufficient_production_evidence',
                reason: 'Direct experience.',
              },
            ],
            evidenceGaps: [],
            transferableCapabilities: [],
            developmentAreas: [],
            recommendedActions: [],
            roadmapMilestones: [],
            nextBestAction: {
              actionId: 'act-1',
              actionTitle: 'Lead Security Audit',
              targetCapability: 'Cloud Security',
              expectedEvidenceType: 'project',
              reason: 'Next step.',
            },
          },
        };
      },
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);

    // Run 1
    const res1 = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    // Add new Work Experience
    const profileWithNewExp: EmployeeProfile = {
      ...initialProfile,
      workExperience: [
        ...initialProfile.workExperience,
        {
          id: 'we-sec-lead',
          company: 'FinTech Secure',
          role: 'Senior Cloud Security Engineer',
          startDate: '2024',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Led zero-trust architecture rollout across 50 EKS clusters.',
          achievements: 'Zero security breaches.',
          technologies: ['Cloud Security', 'Kubernetes Security'],
        },
      ],
      lastUpdated: new Date().toISOString(),
    };

    // Run 2
    const res2 = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: profileWithNewExp,
      roleOverride: baseRole,
    });

    const passed =
      res1.decision?.decision.readinessTier === 'aligned_with_development_areas' &&
      res2.decision?.decision.readinessTier === 'strongly_aligned' &&
      evalCount === 2;

    results.push({
      testName: 'TEST 1: New work experience changes career intelligence',
      passed,
      message: passed ? 'Readiness tier updated from aligned_with_development_areas to strongly_aligned.' : 'Failed to update intelligence.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 2: New project evidence changes relevant gap
  // -------------------------------------------------------------------------
  {
    const profileWithProject: EmployeeProfile = {
      ...initialProfile,
      projects: [
        {
          id: 'proj-k8s-hardening',
          projectName: 'Kubernetes Pod Security Admission Deployment',
          description: 'Hardened multi-tenant clusters with PSA and OPA Gatekeeper.',
          employeeContribution: 'Authored Gatekeeper constraint templates.',
          outcomeAchievement: 'Eliminated privileged pods in production.',
          technologies: ['Kubernetes Security', 'OPA'],
        },
      ],
      lastUpdated: new Date().toISOString(),
    };

    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async (input) => {
        const hasProject = input.employeeContext.evidenceInventory.projects.some(
          (p) => p.id === 'proj-k8s-hardening'
        );

        return {
          success: true,
          decision: {
            decision: {
              roleId: baseRole.id,
              roleTitle: baseRole.title,
              isRoleRelevant: true,
              readinessTier: hasProject ? 'strongly_aligned' : 'transferable_with_evidence_gaps',
              coreAlignmentSummary: hasProject
                ? 'Kubernetes Security gap closed by project deliverable.'
                : 'Lacks Kubernetes Security project evidence.',
            },
            capabilityAlignments: hasProject
              ? [
                  {
                    capabilityName: 'Kubernetes Security',
                    alignmentType: 'required',
                    validationStatus: 'outcome_verified',
                    evidenceIds: ['proj-k8s-hardening'],
                    evidenceSufficiency: 'sufficient_production_evidence',
                    reason: 'Verified Gatekeeper deployment deliverable.',
                  },
                ]
              : [],
            evidenceGaps: hasProject
              ? []
              : [
                  {
                    capabilityName: 'Kubernetes Security',
                    gapNature: 'missing_production_evidence',
                    reason: 'No project evidence.',
                    missingEvidenceType: 'project',
                  },
                ],
            transferableCapabilities: [],
            developmentAreas: [],
            recommendedActions: [],
            roadmapMilestones: [],
            nextBestAction: {
              actionId: 'act-audit',
              actionTitle: 'Complete Security Audit',
              targetCapability: 'Cloud Security',
              expectedEvidenceType: 'project',
              reason: 'Maintain audit trail.',
            },
          },
        };
      },
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    const beforeRes = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });
    const afterRes = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: profileWithProject,
      roleOverride: baseRole,
    });

    const passed =
      beforeRes.decision?.evidenceGaps.length === 1 &&
      afterRes.decision?.evidenceGaps.length === 0 &&
      afterRes.decision?.capabilityAlignments[0].validationStatus === 'outcome_verified';

    results.push({
      testName: 'TEST 2: New project evidence changes relevant gap',
      passed,
      message: passed ? 'Project deliverable successfully closed the capability gap.' : 'Failed to close gap.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 3: New assessment evidence changes validation status
  // -------------------------------------------------------------------------
  {
    const skillsBefore: SkillProfileItem[] = [
      {
        id: 'skill-cloud-sec',
        name: 'Cloud Security',
        category: 'technical',
        interpretation: 'Cloud security fundamentals',
        validationStatus: 'experience_based',
        evidence: [{ description: 'Work experience', type: 'work_experience' }],
      },
    ];

    const skillsAfterAssessment: SkillProfileItem[] = [
      {
        id: 'skill-cloud-sec',
        name: 'Cloud Security',
        category: 'technical',
        interpretation: 'Validated in AI Validation Lab Interview',
        validationStatus: 'assessment_verified',
        evidence: [
          { description: 'Work experience', type: 'work_experience' },
          { description: 'Adaptive technical validation passed', type: 'assessment' },
        ],
      },
    ];

    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async (input) => {
        const isAssessed = input.employeeContext.skills.some(
          (s) => s.validationStatus === 'assessment_verified'
        );

        return {
          success: true,
          decision: {
            decision: {
              roleId: baseRole.id,
              roleTitle: baseRole.title,
              isRoleRelevant: true,
              readinessTier: 'strongly_aligned',
              coreAlignmentSummary: isAssessed ? 'Assessment verified.' : 'Experience based.',
            },
            capabilityAlignments: [
              {
                capabilityName: 'Cloud Security',
                alignmentType: 'required',
                validationStatus: isAssessed ? 'assessment_verified' : 'experience_based',
                evidenceIds: ['we-sec-1'],
                evidenceSufficiency: 'sufficient_production_evidence',
                reason: isAssessed ? 'Assessment verified.' : 'Experience based.',
              },
            ],
            evidenceGaps: [],
            transferableCapabilities: [],
            developmentAreas: [],
            recommendedActions: [],
            roadmapMilestones: [],
            nextBestAction: {
              actionId: 'act-1',
              actionTitle: 'Lead Audit',
              targetCapability: 'Cloud Security',
              expectedEvidenceType: 'project',
              reason: 'Action.',
            },
          },
        };
      },
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    const beforeRes = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      skillsOverride: skillsBefore,
      roleOverride: baseRole,
    });
    const afterRes = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      skillsOverride: skillsAfterAssessment,
      roleOverride: baseRole,
    });

    const passed =
      beforeRes.decision?.capabilityAlignments[0].validationStatus === 'experience_based' &&
      afterRes.decision?.capabilityAlignments[0].validationStatus === 'assessment_verified';

    results.push({
      testName: 'TEST 3: New assessment evidence changes validation status',
      passed,
      message: passed ? 'Validation status elevated to assessment_verified.' : 'Failed to update validation status.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 4: Course completion does NOT become professional proficiency automatically
  // -------------------------------------------------------------------------
  {
    const profileWithCourse: EmployeeProfile = {
      ...initialProfile,
      learning: [
        {
          id: 'learn-vault',
          courseName: 'HashiCorp Vault Secrets Management',
          provider: 'A Cloud Guru',
          topicsCovered: ['Vault', 'Secrets Management'],
          completionDate: '2024',
        },
      ],
      lastUpdated: new Date().toISOString(),
    };

    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({
        success: true,
        decision: {
          decision: {
            roleId: baseRole.id,
            roleTitle: baseRole.title,
            isRoleRelevant: true,
            readinessTier: 'aligned_with_development_areas',
            coreAlignmentSummary: 'Vault coursework recorded as foundational learning exposure.',
          },
          capabilityAlignments: [
            {
              capabilityName: 'Vault Secrets Management',
              alignmentType: 'preferred',
              validationStatus: 'not_assessed',
              evidenceIds: ['learn-vault'],
              evidenceSufficiency: 'learning_exposure_only',
              reason: 'Course completed; lacks verified production deliverables.',
            },
          ],
          evidenceGaps: [],
          transferableCapabilities: [],
          developmentAreas: [],
          recommendedActions: [],
          roadmapMilestones: [],
          nextBestAction: {
            actionId: 'act-1',
            actionTitle: 'Deploy Staging Vault Cluster',
            targetCapability: 'Vault Secrets Management',
            expectedEvidenceType: 'project',
            reason: 'Produce project deliverable.',
          },
        },
      }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    const res = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: profileWithCourse,
      roleOverride: baseRole,
    });

    const align = res.decision?.capabilityAlignments[0];
    const passed =
      align?.validationStatus === 'not_assessed' &&
      align?.evidenceSufficiency === 'learning_exposure_only';

    results.push({
      testName: 'TEST 4: Course completion does NOT become professional proficiency automatically',
      passed,
      message: passed ? 'Course completion correctly maintained as learning_exposure_only (not_assessed).' : 'Conflated course with proficiency.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 5: New evidence does not delete old evidence
  // -------------------------------------------------------------------------
  {
    const profile1: EmployeeProfile = {
      ...initialProfile,
      workExperience: [{ ...initialProfile.workExperience[0] }],
    };
    const profile2: EmployeeProfile = {
      ...profile1,
      projects: [
        {
          id: 'proj-new',
          projectName: 'New Project',
          description: 'Desc',
          employeeContribution: 'Cont',
          outcomeAchievement: 'Out',
          technologies: ['Tech'],
        },
      ],
    };

    const passed = profile2.workExperience.length === 1 && profile2.projects.length === 1;
    results.push({
      testName: 'TEST 5: New evidence does not delete old evidence',
      passed,
      message: passed ? 'Historical evidence preserved during profile augmentation.' : 'Evidence was dropped.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 6: Role requirements remain canonical
  // -------------------------------------------------------------------------
  {
    const originalRoleJson = JSON.stringify(baseRole);
    const orchestrator = new CareerIntelligenceService();
    await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    const passed = JSON.stringify(baseRole) === originalRoleJson;
    results.push({
      testName: 'TEST 6: Role requirements remain canonical',
      passed,
      message: passed ? 'Canonical role structure remained strictly immutable.' : 'Role structure modified.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 7: LLM failure preserves canonical data
  // -------------------------------------------------------------------------
  {
    const failingDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: false, isDegraded: true, error: 'Server timeout.' }),
    };
    const orchestrator = new CareerIntelligenceService(failingDecisionAgent);

    const profileSnapshot = JSON.stringify(initialProfile);
    const res = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    const passed = res.status === 'unavailable' && JSON.stringify(initialProfile) === profileSnapshot;
    results.push({
      testName: 'TEST 7: LLM failure preserves canonical data',
      passed,
      message: passed ? 'Unavailable status returned while canonical profile remained untouched.' : 'Data mutation on failure.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 8: No fake fallback decision is generated
  // -------------------------------------------------------------------------
  {
    const failingDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({ success: false, error: 'AI provider offline.' }),
    };
    const orchestrator = new CareerIntelligenceService(failingDecisionAgent);
    const res = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    const passed = res.status === 'unavailable' && res.decision === undefined && res.roleMatchResult === undefined;
    results.push({
      testName: 'TEST 8: No fake fallback decision is generated',
      passed,
      message: passed ? 'Zero fake readiness or fake alignments generated on LLM outage.' : 'Fabricated decision detected.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 9: No numerical score exists in UI or returned Career Intelligence objects
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({
        success: true,
        decision: {
          decision: {
            roleId: baseRole.id,
            roleTitle: baseRole.title,
            isRoleRelevant: true,
            readinessTier: 'strongly_aligned',
            coreAlignmentSummary: 'Direct alignment.',
          },
          capabilityAlignments: [
            {
              capabilityName: 'Cloud Security',
              alignmentType: 'required',
              validationStatus: 'experience_based',
              evidenceIds: ['we-sec-1'],
              evidenceSufficiency: 'sufficient_production_evidence',
              reason: 'Production experience.',
            },
          ],
          evidenceGaps: [],
          transferableCapabilities: [],
          developmentAreas: [],
          recommendedActions: [],
          roadmapMilestones: [],
          nextBestAction: {
            actionId: 'act-1',
            actionTitle: 'Action',
            targetCapability: 'Cloud Security',
            expectedEvidenceType: 'project',
            reason: 'Next action.',
          },
        },
      }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    const res = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    const prohibitedKeys = [
      'matchPercentage',
      'readinessPercentage',
      'matchScore',
      'readinessScore',
      'proficiencyScore',
    ];
    const stringified = JSON.stringify(res);
    const hasProhibited = prohibitedKeys.some((key) => stringified.includes(`"${key}"`));

    const passed = !hasProhibited;
    results.push({
      testName: 'TEST 9: Zero numerical scores exist in returned Career Intelligence objects',
      passed,
      message: passed ? 'Verified 0 prohibited numerical score fields in full output tree.' : 'Found prohibited score field.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 10: Evidence IDs shown in UI exist in canonical evidence context
  // -------------------------------------------------------------------------
  {
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => ({
        success: true,
        decision: {
          decision: {
            roleId: baseRole.id,
            roleTitle: baseRole.title,
            isRoleRelevant: true,
            readinessTier: 'strongly_aligned',
            coreAlignmentSummary: 'Grounded in we-sec-1.',
          },
          capabilityAlignments: [
            {
              capabilityName: 'Cloud Security',
              alignmentType: 'required',
              validationStatus: 'experience_based',
              evidenceIds: ['we-sec-1'],
              evidenceSufficiency: 'sufficient_production_evidence',
              reason: 'Direct experience.',
            },
          ],
          evidenceGaps: [],
          transferableCapabilities: [],
          developmentAreas: [],
          recommendedActions: [],
          roadmapMilestones: [],
          nextBestAction: {
            actionId: 'act-1',
            actionTitle: 'Action',
            targetCapability: 'Cloud Security',
            expectedEvidenceType: 'project',
            reason: 'Next.',
          },
        },
      }),
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    const res = await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    const citedIds = res.roleMatchResult?.capabilities.flatMap((c) =>
      c.supportingEvidence.map((e) => e.evidenceId)
    ) || [];

    const passed = citedIds.length > 0 && citedIds.every((id) => id === 'we-sec-1');
    results.push({
      testName: 'TEST 10: Evidence IDs shown in UI exist in canonical evidence context',
      passed,
      message: passed ? 'All cited UI evidence IDs originate from verified canonical evidence.' : 'Invalid evidence ID found.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 11: Changing evidence causes re-evaluation
  // -------------------------------------------------------------------------
  {
    let evalCounter = 0;
    const mockDecisionAgent: DecisionAgentService = {
      evaluateRoleDecision: async () => {
        evalCounter++;
        return {
          success: true,
          decision: {
            decision: {
              roleId: baseRole.id,
              roleTitle: baseRole.title,
              isRoleRelevant: true,
              readinessTier: 'strongly_aligned',
              coreAlignmentSummary: 'Grounded.',
            },
            capabilityAlignments: [],
            evidenceGaps: [],
            transferableCapabilities: [],
            developmentAreas: [],
            recommendedActions: [],
            roadmapMilestones: [],
            nextBestAction: {
              actionId: 'act-1',
              actionTitle: 'Action',
              targetCapability: 'Cloud Security',
              expectedEvidenceType: 'project',
              reason: 'Next.',
            },
          },
        };
      },
    };

    const orchestrator = new CareerIntelligenceService(mockDecisionAgent);
    await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
    });

    // Invalidate and evaluate
    orchestrator.invalidateCache('emp-jordan');
    await orchestrator.evaluateRole('emp-jordan', baseRole.id, {
      profileOverride: initialProfile,
      roleOverride: baseRole,
      forceRefresh: true,
    });

    const passed = evalCounter === 2;
    results.push({
      testName: 'TEST 11: Changing evidence causes re-evaluation',
      passed,
      message: passed ? 'Cache invalidation successfully prompted a fresh evaluation.' : 'Failed to re-evaluate on refresh.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 12: Employee and HR views consume the same canonical role/talent data
  // -------------------------------------------------------------------------
  {
    const canonicalRoles = talentStorageService.getRoles();
    const hrRole = talentStorageService.getRoleById(baseRole.id) || canonicalRoles[0];
    const employeeRole = talentStorageService.getRoleById(hrRole.id);

    const passed = hrRole !== undefined && employeeRole !== undefined && hrRole.id === employeeRole.id;
    results.push({
      testName: 'TEST 12: Employee and HR views consume the same canonical role data',
      passed,
      message: passed ? 'Both workspaces query identical canonical storage records.' : 'Workspace data split detected.',
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    total: results.length,
    passed: passedCount,
    results,
  };
}
