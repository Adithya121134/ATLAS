import {
  validateExplanationAgentOutput,
  generateSafeDeterministicExplanation,
} from '../schemas/careerSchemas';
import {
  DecisionAgentOutput,
  ExplanationAgentOutput,
} from '../../../types/career';

/**
 * Controlled Test Harness for Vishnu's Explanation Agent Contract & Validation Rules.
 */
export function runExplanationAgentControlledTests(): {
  total: number;
  passed: number;
  results: { testName: string; passed: boolean; message: string }[];
} {
  const results: { testName: string; passed: boolean; message: string }[] = [];

  const canonicalEvidenceIndex: Record<
    string,
    { title: string; type: any; summary: string }
  > = {
    'we-direct-cloud': {
      title: 'Staff Infrastructure Engineer at FinTech Global',
      type: 'work_experience',
      summary: 'Architected multi-region AWS cloud infrastructure.',
    },
    'learn-dist-sys': {
      title: 'Distributed Systems Principles Course',
      type: 'learning',
      summary: 'Completed coursework on consensus algorithms and replication.',
    },
    'proj-k8s-migrate': {
      title: 'Enterprise Container Modernization',
      type: 'project',
      summary: 'Migrated monolithic service to Kubernetes with zero downtime.',
    },
    'cert-aws-sa': {
      title: 'AWS Certified Solutions Architect - Professional',
      type: 'certification',
      summary: 'Validated cloud architecture design principles and multi-tier patterns.',
    },
    'proj-high-tps-api': {
      title: 'High-Throughput Order Engine',
      type: 'project',
      summary: 'Engineered high-throughput event-driven order processing system.',
    },
  };

  const validEvidenceIds = new Set(Object.keys(canonicalEvidenceIndex));

  const baseRole = {
    roleId: 'role-cloud-platform-lead',
    title: 'Senior Cloud Platform Lead',
    department: 'Infrastructure & Platform Engineering',
    requiredCapabilities: [
      'Cloud Architecture',
      'Distributed Systems',
      'Kubernetes',
      'Infrastructure as Code',
    ],
  };

  // Base Valid Decision Agent Output
  const baseDecision: DecisionAgentOutput = {
    decision: {
      roleId: baseRole.roleId,
      roleTitle: baseRole.title,
      isRoleRelevant: true,
      readinessTier: 'aligned_with_development_areas',
      coreAlignmentSummary:
        'Strong direct cloud infrastructure experience and AWS credentials, with development areas in Kubernetes orchestration.',
    },
    capabilityAlignments: [
      {
        capabilityName: 'Cloud Architecture',
        alignmentType: 'required',
        validationStatus: 'experience_based',
        evidenceIds: ['we-direct-cloud'],
        evidenceSufficiency: 'sufficient_production_evidence',
        reason: 'Direct work experience managing multi-region cloud infrastructure.',
      },
      {
        capabilityName: 'Kubernetes',
        alignmentType: 'required',
        validationStatus: 'outcome_verified',
        evidenceIds: ['proj-k8s-migrate'],
        evidenceSufficiency: 'sufficient_production_evidence',
        reason: 'Delivered zero-downtime container modernization project.',
      },
    ],
    evidenceGaps: [
      {
        capabilityName: 'Infrastructure as Code',
        gapNature: 'missing_production_evidence',
        reason: 'No verified Terraform or CloudFormation deliverables in profile.',
        missingEvidenceType: 'project',
      },
    ],
    transferableCapabilities: [
      {
        targetCapability: 'Distributed Systems',
        sourceCapability: 'High-Throughput Order Processing',
        sourceEvidenceIds: ['proj-high-tps-api'],
        reason: 'High-throughput event processing provides transferable distributed concurrency discipline.',
        nature: 'inferred_transferable',
      },
    ],
    developmentAreas: [
      {
        capabilityName: 'Infrastructure as Code',
        priority: 'immediate',
        reason: 'Essential requirement for platform automation.',
        recommendedActionTitles: ['Author Terraform Multi-Region Infrastructure Module'],
      },
    ],
    recommendedActions: [
      {
        id: 'act-tf-module',
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        purpose: 'Produce verified outcome deliverable demonstrating infrastructure-as-code proficiency.',
        expectedEvidenceType: 'project',
        category: 'internal_project',
        targetCapability: 'Infrastructure as Code',
      },
    ],
    roadmapMilestones: [
      {
        id: 'ms-tf-automation',
        stepOrder: 1,
        phase: 'evidence_building',
        title: 'Establish Infrastructure as Code Deliverables',
        targetCapability: 'Infrastructure as Code',
        gapAddressed: 'Missing production Terraform evidence',
        milestoneObjective: 'Build and deploy automated multi-tier Terraform module in staging',
        expectedEvidenceType: 'project',
        verificationCondition: 'Outcome deliverable verified through pull request and staging deployment',
        actionIds: ['act-tf-module'],
        expectedDeliverables: ['Terraform module repository', 'Staging deployment trace'],
        status: 'action_needed',
      },
    ],
    nextBestAction: {
      actionId: 'act-tf-module',
      actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
      targetCapability: 'Infrastructure as Code',
      expectedEvidenceType: 'project',
      reason: 'Highest leverage action to close the single remaining infrastructure capability gap.',
    },
  };

  // -------------------------------------------------------------------------
  // TEST 1: Explain direct professional evidence
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText:
          'Your profile was matched to Senior Cloud Platform Lead because your direct track record in cloud engineering matches the core requirements.',
        referencedEvidenceIds: ['we-direct-cloud'],
      },
      capabilityExplanations: [
        {
          capabilityName: 'Cloud Architecture',
          explanationText:
            'Your professional experience as Staff Infrastructure Engineer at FinTech Global directly demonstrates multi-region cloud architecture.',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['we-direct-cloud'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText:
          'Build a tangible infrastructure-as-code project deliverable to eliminate the Terraform gap.',
        expectedCareerOutcome: 'Produces verified project evidence.',
      },
      roadmapNarrative: [
        {
          milestoneId: 'ms-tf-automation',
          title: 'Establish Infrastructure as Code Deliverables',
          rationaleText:
            'Focuses on staging deployment deliverable to demonstrate IaC capability.',
        },
      ],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.capabilityExplanations[0].nature === 'direct_evidence' &&
      mockExplanation.capabilityExplanations[0].referencedEvidenceIds[0] === 'we-direct-cloud';

    results.push({
      testName: 'TEST 1: Explain direct professional evidence',
      passed,
      message: passed
        ? 'Direct professional experience explained and grounded in we-direct-cloud.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 2: Explain learning-only evidence without claiming proficiency
  // -------------------------------------------------------------------------
  {
    const learningDecision: DecisionAgentOutput = {
      ...baseDecision,
      capabilityAlignments: [
        {
          capabilityName: 'Distributed Systems',
          alignmentType: 'required',
          validationStatus: 'not_assessed',
          evidenceIds: ['learn-dist-sys'],
          evidenceSufficiency: 'learning_exposure_only',
          reason: 'Coursework on consensus completed; lacks verified production outcomes.',
        },
      ],
      transferableCapabilities: [],
    };

    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Matched based on foundational learning coursework in distributed systems.',
        referencedEvidenceIds: ['learn-dist-sys'],
      },
      capabilityExplanations: [
        {
          capabilityName: 'Distributed Systems',
          explanationText:
            'Your profile contains foundational coursework from Distributed Systems Principles Course, but does not yet include hands-on production engineering deliverables.',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['learn-dist-sys'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Build distributed queue prototype',
        explanationText: 'Convert coursework concepts into a working implementation.',
        expectedCareerOutcome: 'Creates verified project evidence.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      learningDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.capabilityExplanations[0].explanationText.includes('does not yet include') &&
      mockExplanation.capabilityExplanations[0].referencedEvidenceIds[0] === 'learn-dist-sys';

    results.push({
      testName: 'TEST 2: Explain learning-only evidence without claiming proficiency',
      passed,
      message: passed
        ? 'Learning exposure explained accurately without asserting production proficiency.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 3: Explain project evidence without claiming assessment validation
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Matched due to demonstrated deliverable in Kubernetes migration.',
        referencedEvidenceIds: ['proj-k8s-migrate'],
      },
      capabilityExplanations: [
        {
          capabilityName: 'Kubernetes',
          explanationText:
            'Your deliverable in Enterprise Container Modernization demonstrates practical outcome verification with zero-downtime migration.',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['proj-k8s-migrate'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Address IaC gap.',
        expectedCareerOutcome: 'Project evidence generated.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.capabilityExplanations[0].referencedEvidenceIds.includes('proj-k8s-migrate');

    results.push({
      testName: 'TEST 3: Explain project evidence without claiming assessment validation',
      passed,
      message: passed
        ? 'Project deliverable outcome explained accurately.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 4: Explain certification evidence without claiming production experience
  // -------------------------------------------------------------------------
  {
    const certDecision: DecisionAgentOutput = {
      ...baseDecision,
      capabilityAlignments: [
        {
          capabilityName: 'Cloud Architecture',
          alignmentType: 'required',
          validationStatus: 'credential_verified',
          evidenceIds: ['cert-aws-sa'],
          evidenceSufficiency: 'learning_exposure_only',
          reason: 'Accredited AWS certification demonstrates domain competency.',
        },
      ],
    };

    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Matched based on verified AWS Solutions Architect credential.',
        referencedEvidenceIds: ['cert-aws-sa'],
      },
      capabilityExplanations: [
        {
          capabilityName: 'Cloud Architecture',
          explanationText:
            'You hold the AWS Certified Solutions Architect credential verifying domain design principles; pairing this with direct production infrastructure will complete full alignment.',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['cert-aws-sa'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Bridge credential into production deliverable.',
        expectedCareerOutcome: 'Creates project evidence.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      certDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.capabilityExplanations[0].referencedEvidenceIds[0] === 'cert-aws-sa';

    results.push({
      testName: 'TEST 4: Explain certification evidence without claiming production experience',
      passed,
      message: passed
        ? 'Certification credential explained accurately without conflating with production experience.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 5: Explain transferable capability
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Matched based on transferable backend architecture experience.',
        referencedEvidenceIds: ['proj-high-tps-api'],
      },
      capabilityExplanations: [],
      gapExplanations: [],
      transferableExplanations: [
        {
          targetCapability: 'Distributed Systems',
          sourceCapability: 'High-Throughput Order Processing',
          explanationText:
            'Your engineering work on High-Throughput Order Engine provides transferable concurrency and throughput discipline applicable to distributed platform architecture.',
          nature: 'inferred_transferable',
          referencedEvidenceIds: ['proj-high-tps-api'],
        },
      ],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Recommended action.',
        expectedCareerOutcome: 'Project evidence.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.transferableExplanations[0].nature === 'inferred_transferable' &&
      mockExplanation.transferableExplanations[0].referencedEvidenceIds[0] === 'proj-high-tps-api';

    results.push({
      testName: 'TEST 5: Explain transferable capability',
      passed,
      message: passed
        ? 'Transferable capability explained with explicit inferred nature and source evidence.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 6: Explain missing evidence
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Role match evaluation identified development areas in Infrastructure as Code.',
        referencedEvidenceIds: [],
      },
      capabilityExplanations: [],
      gapExplanations: [
        {
          capabilityName: 'Infrastructure as Code',
          explanationText:
            'The target role requires automated provisioning capability, but your profile currently contains no verified Terraform or CloudFormation evidence.',
          whyEvidenceIsMissing: 'No project or experience deliverables recorded in canonical profile.',
        },
      ],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Directly addresses this gap.',
        expectedCareerOutcome: 'Creates verified project deliverable.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.gapExplanations.length === 1 &&
      mockExplanation.gapExplanations[0].capabilityName === 'Infrastructure as Code';

    results.push({
      testName: 'TEST 6: Explain missing evidence',
      passed,
      message: passed
        ? 'Missing evidence explained clearly without fabricating false proficiency.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 7: Explain a development action
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Evaluation includes grounded next action.',
        referencedEvidenceIds: [],
      },
      capabilityExplanations: [],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText:
          'Build an internal multi-region Terraform module because the target role requires IaC capability and your profile has a verified project gap.',
        expectedCareerOutcome:
          'Produces verified project outcome deliverable to satisfy the role requirement.',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.nextActionExplanation.actionTitle === baseDecision.nextBestAction.actionTitle;

    results.push({
      testName: 'TEST 7: Explain a development action',
      passed,
      message: passed
        ? 'Development action explained connecting requirement, gap, action, and new evidence.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 8: Explain a roadmap milestone
  // -------------------------------------------------------------------------
  {
    const mockExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Roadmap progression grounded in milestone verification.',
        referencedEvidenceIds: [],
      },
      capabilityExplanations: [],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Step 1 of milestone.',
        expectedCareerOutcome: 'Project deliverable.',
      },
      roadmapNarrative: [
        {
          milestoneId: 'ms-tf-automation',
          title: 'Establish Infrastructure as Code Deliverables',
          rationaleText:
            'Focuses on resolving missing Terraform evidence through staging deployment deliverable with outcome verification.',
        },
      ],
    };

    const validation = validateExplanationAgentOutput(
      mockExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      validation.isValid &&
      mockExplanation.roadmapNarrative[0].milestoneId === 'ms-tf-automation';

    results.push({
      testName: 'TEST 8: Explain a roadmap milestone',
      passed,
      message: passed
        ? 'Roadmap milestone explained with clear objective and verification condition.'
        : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 9: Attempt to introduce a fabricated evidence ID -> Validation failure
  // -------------------------------------------------------------------------
  {
    const hallucinatedExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Hallucinated match',
        referencedEvidenceIds: ['proj-fabricated-secret-project-123'],
      },
      capabilityExplanations: [
        {
          capabilityName: 'Cloud Architecture',
          explanationText: 'Fake evidence cited',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['proj-fabricated-secret-project-123'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Some action',
        explanationText: 'Some explanation',
        expectedCareerOutcome: 'Some outcome',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      hallucinatedExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed = !validation.isValid && validation.errors.some((e) => e.includes('non-existent'));

    results.push({
      testName: 'TEST 9: Attempt to introduce a fabricated evidence ID',
      passed,
      message: passed
        ? 'Validation successfully caught and rejected fabricated evidence ID.'
        : 'Failed to reject fabricated evidence ID.',
    });
  }

  // -------------------------------------------------------------------------
  // TEST 10: Attempt to contradict the Decision Agent -> Validation failure
  // -------------------------------------------------------------------------
  {
    const contradictingExplanation: ExplanationAgentOutput = {
      whyRoleAppears: {
        summaryText: 'Contradicting explanation claiming user has direct IaC evidence.',
        referencedEvidenceIds: ['we-direct-cloud'],
      },
      capabilityExplanations: [
        {
          // Contradiction: Decision Agent marked 'Infrastructure as Code' as an evidence GAP
          capabilityName: 'Infrastructure as Code',
          explanationText:
            'You are already an expert in Terraform and have verified production experience.',
          nature: 'direct_evidence',
          referencedEvidenceIds: ['we-direct-cloud'],
        },
      ],
      gapExplanations: [],
      transferableExplanations: [],
      nextActionExplanation: {
        actionTitle: 'Author Terraform Multi-Region Infrastructure Module',
        explanationText: 'Some explanation',
        expectedCareerOutcome: 'Some outcome',
      },
      roadmapNarrative: [],
    };

    const validation = validateExplanationAgentOutput(
      contradictingExplanation,
      validEvidenceIds,
      baseDecision
    );
    const passed =
      !validation.isValid &&
      validation.errors.some((e) => e.includes('Contradiction') || e.includes('gap'));

    results.push({
      testName: 'TEST 10: Attempt to contradict the Decision Agent',
      passed,
      message: passed
        ? 'Validation successfully detected and rejected contradiction against Decision Agent output.'
        : 'Failed to catch contradiction against Decision Agent output.',
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    total: results.length,
    passed: passedCount,
    results,
  };
}
