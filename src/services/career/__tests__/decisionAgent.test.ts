import { buildAuthoritativeEvidenceContext } from '../context/evidenceContextBuilder';
import { validateDecisionAgentOutput } from '../schemas/careerSchemas';
import { EmployeeProfile, SkillProfileItem } from '../../../types/employee';
import { CanonicalRole } from '../../../types/canonical';
import { DecisionAgentOutput } from '../../../types/career';

/**
 * Controlled Test Harness for Vishnu's Decision Agent Contract & Validation Rules.
 */
export function runDecisionAgentControlledTests(): {
  total: number;
  passed: number;
  results: { testName: string; passed: boolean; message: string }[];
} {
  const results: { testName: string; passed: boolean; message: string }[] = [];

  const baseRole: CanonicalRole = {
    id: 'role-cloud-platform',
    title: 'Lead Cloud Platform Architect',
    department: 'Infrastructure',
    location: 'Hybrid',
    description: 'Design enterprise cloud infrastructure and distributed microservices.',
    requiredSkills: ['Cloud Architecture', 'Distributed Systems', 'Kubernetes'],
    preferredSkills: ['Kafka', 'Terraform'],
    minExperienceYears: 5,
    status: 'open',
    createdDate: '2026-09-01',
  };

  // -------------------------------------------------------------------------
  // TEST 1: Direct professional experience matching role
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Test Candidate',
        currentRole: 'Senior Cloud Engineer',
        department: 'Infrastructure',
        yearsOfExperience: 6,
        careerInterestsSummary: 'Enterprise cloud platforms',
      },
      workExperience: [
        {
          id: 'we-direct-cloud',
          company: 'Acme Corp',
          role: 'Senior Cloud Engineer',
          startDate: '2022',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Architected multi-region AWS cloud infrastructure and Kubernetes clusters.',
          achievements: 'Achieved 99.99% availability.',
          technologies: ['AWS', 'Kubernetes', 'Cloud Architecture'],
        },
      ],
      projects: [],
      learning: [],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: ['Lead Cloud Platform Architect'], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'strongly_aligned',
        coreAlignmentSummary: 'Direct professional experience managing multi-region cloud infrastructure and Kubernetes.',
      },
      capabilityAlignments: [
        {
          capabilityName: 'Cloud Architecture',
          alignmentType: 'required',
          validationStatus: 'experience_based',
          evidenceIds: ['we-direct-cloud'],
          evidenceSufficiency: 'sufficient_production_evidence',
          reason: 'Direct work experience at Acme Corp.',
        },
      ],
      evidenceGaps: [],
      transferableCapabilities: [],
      developmentAreas: [],
      recommendedActions: [],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-1',
        actionTitle: 'Lead Architecture Review',
        targetCapability: 'Cloud Architecture',
        expectedEvidenceType: 'project',
        reason: 'Solidify lead scope.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed = validation.isValid && mockOutput.capabilityAlignments[0].validationStatus === 'experience_based';
    results.push({
      testName: 'TEST 1: Direct professional experience recognized',
      passed,
      message: passed ? 'Direct experience correctly attributed to we-direct-cloud.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 2: Course completion but no practical experience
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Learning Candidate',
        currentRole: 'Junior Developer',
        department: 'Engineering',
        yearsOfExperience: 1,
        careerInterestsSummary: 'Exploring distributed systems',
      },
      workExperience: [],
      projects: [],
      learning: [
        {
          id: 'learn-dist-sys-101',
          courseName: 'Distributed Systems Principles',
          provider: 'Coursera',
          topicsCovered: ['Consensus', 'Raft', 'Replication'],
          completionDate: '2024',
        },
      ],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'exploratory_trajectory',
        coreAlignmentSummary: 'Foundational learning exposure in distributed systems without production project evidence.',
      },
      capabilityAlignments: [
        {
          capabilityName: 'Distributed Systems',
          alignmentType: 'required',
          validationStatus: 'not_assessed',
          evidenceIds: ['learn-dist-sys-101'],
          evidenceSufficiency: 'learning_exposure_only',
          reason: 'Coursework exposure completed, but lacks verified production deliverables.',
        },
      ],
      evidenceGaps: [
        {
          capabilityName: 'Distributed Systems',
          gapNature: 'missing_production_evidence',
          reason: 'Candidate has learning coursework but no verified production projects.',
          missingEvidenceType: 'project',
        },
      ],
      transferableCapabilities: [],
      developmentAreas: [
        {
          capabilityName: 'Distributed Systems',
          priority: 'immediate',
          reason: 'Core prerequisite for platform architect.',
          recommendedActionTitles: ['Build practical streaming service deliverable'],
        },
      ],
      recommendedActions: [
        {
          id: 'act-dist-proj',
          actionTitle: 'Build practical streaming service deliverable',
          purpose: 'Convert coursework knowledge into verifiable project evidence.',
          expectedEvidenceType: 'project',
          category: 'internal_project',
          targetCapability: 'Distributed Systems',
        },
      ],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-dist-proj',
        actionTitle: 'Build practical streaming service deliverable',
        targetCapability: 'Distributed Systems',
        expectedEvidenceType: 'project',
        reason: 'Highest leverage action to build required production evidence.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed =
      validation.isValid &&
      mockOutput.capabilityAlignments[0].evidenceSufficiency === 'learning_exposure_only' &&
      mockOutput.capabilityAlignments[0].validationStatus === 'not_assessed';

    results.push({
      testName: 'TEST 2: Course completion marked as learning exposure only',
      passed,
      message: passed ? 'Learning coursework correctly kept as not_assessed.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 3: Project evidence but no formal assessment
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Project Contributor',
        currentRole: 'Backend Engineer',
        department: 'Engineering',
        yearsOfExperience: 3,
        careerInterestsSummary: 'Microservices and Kubernetes',
      },
      workExperience: [],
      projects: [
        {
          id: 'proj-k8s-migration',
          projectName: 'Container Modernization',
          description: 'Migrated monolithic service to Kubernetes cluster.',
          employeeContribution: 'Authored Helm charts and Kubernetes manifests.',
          outcomeAchievement: 'Zero-downtime deployment achieved.',
          technologies: ['Kubernetes', 'Docker'],
        },
      ],
      learning: [],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'aligned_with_development_areas',
        coreAlignmentSummary: 'Demonstrated project deliverable in Kubernetes migration.',
      },
      capabilityAlignments: [
        {
          capabilityName: 'Kubernetes',
          alignmentType: 'required',
          validationStatus: 'outcome_verified',
          evidenceIds: ['proj-k8s-migration'],
          evidenceSufficiency: 'sufficient_production_evidence',
          reason: 'Verified project outcome deliverable.',
        },
      ],
      evidenceGaps: [],
      transferableCapabilities: [],
      developmentAreas: [],
      recommendedActions: [],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-k8s-eval',
        actionTitle: 'Complete AI Validation Lab Assessment',
        targetCapability: 'Kubernetes',
        expectedEvidenceType: 'assessment',
        reason: 'Validate project experience through adaptive interview.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed = validation.isValid && mockOutput.capabilityAlignments[0].validationStatus === 'outcome_verified';
    results.push({
      testName: 'TEST 3: Project evidence correctly categorized as outcome_verified',
      passed,
      message: passed ? 'Project deliverable categorized as outcome_verified.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 4: Certification but no project evidence
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Certified Engineer',
        currentRole: 'Software Developer',
        department: 'Engineering',
        yearsOfExperience: 2,
        careerInterestsSummary: 'Cloud systems',
      },
      workExperience: [],
      projects: [],
      learning: [],
      certifications: [
        {
          id: 'cert-cka',
          certificationName: 'Certified Kubernetes Administrator (CKA)',
          issuingOrganization: 'Linux Foundation',
          issueDate: '2024',
          relatedSkills: ['Kubernetes'],
        },
      ],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'aligned_with_development_areas',
        coreAlignmentSummary: 'Accredited CKA certification recorded.',
      },
      capabilityAlignments: [
        {
          capabilityName: 'Kubernetes',
          alignmentType: 'required',
          validationStatus: 'credential_verified',
          evidenceIds: ['cert-cka'],
          evidenceSufficiency: 'learning_exposure_only',
          reason: 'Formal credential verified, but candidate has not yet recorded direct production project deliverables.',
        },
      ],
      evidenceGaps: [
        {
          capabilityName: 'Kubernetes',
          gapNature: 'missing_production_evidence',
          reason: 'Certification validates knowledge; production project deliverable needed.',
          missingEvidenceType: 'project',
        },
      ],
      transferableCapabilities: [],
      developmentAreas: [],
      recommendedActions: [],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-k8s-prod',
        actionTitle: 'Deploy production Kubernetes cluster module',
        targetCapability: 'Kubernetes',
        expectedEvidenceType: 'project',
        reason: 'Ground CKA certification with production project evidence.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed = validation.isValid && mockOutput.capabilityAlignments[0].validationStatus === 'credential_verified';
    results.push({
      testName: 'TEST 4: Certification correctly categorized as credential_verified',
      passed,
      message: passed ? 'Certification categorized as credential_verified.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 5: Transferable capability explicitly marked as inferred
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Backend Dev',
        currentRole: 'Backend Engineer',
        department: 'Engineering',
        yearsOfExperience: 4,
        careerInterestsSummary: 'Distributed systems',
      },
      workExperience: [
        {
          id: 'we-high-tps',
          company: 'Fintech Inc',
          role: 'Backend Engineer',
          startDate: '2022',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Built real-time high-throughput transactional APIs.',
          achievements: 'Handled 5,000 TPS.',
          technologies: ['Java', 'PostgreSQL', 'Redis'],
        },
      ],
      projects: [],
      learning: [],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'transferable_with_evidence_gaps',
        coreAlignmentSummary: 'High-throughput transactional API experience transfers to distributed systems discipline.',
      },
      capabilityAlignments: [],
      evidenceGaps: [],
      transferableCapabilities: [
        {
          targetCapability: 'Distributed Systems',
          sourceCapability: 'High-Throughput Backend Engineering',
          sourceEvidenceIds: ['we-high-tps'],
          reason: 'Handling 5k TPS transactional workflows provides transferable operational concurrency discipline.',
          nature: 'inferred_transferable',
        },
      ],
      developmentAreas: [],
      recommendedActions: [],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-trans',
        actionTitle: 'Contribute to distributed consensus project',
        targetCapability: 'Distributed Systems',
        expectedEvidenceType: 'project',
        reason: 'Ground transferable concurrency experience with explicit distributed consensus deliverables.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed =
      validation.isValid &&
      mockOutput.transferableCapabilities[0].nature === 'inferred_transferable' &&
      mockOutput.transferableCapabilities[0].sourceEvidenceIds[0] === 'we-high-tps';

    results.push({
      testName: 'TEST 5: Transferable capability explicitly marked as inferred_transferable',
      passed,
      message: passed ? 'Transferable capability verified with explicit inferred nature.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 6: No relevant evidence (insufficient evidence)
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Marketing Specialist',
        currentRole: 'Content Strategist',
        department: 'Marketing',
        yearsOfExperience: 3,
        careerInterestsSummary: 'Digital copywriting',
      },
      workExperience: [
        {
          id: 'we-marketing',
          company: 'Media Global',
          role: 'Content Specialist',
          startDate: '2023',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Authored digital marketing campaigns.',
          achievements: 'Grew engagement 20%.',
          technologies: ['SEO', 'Copywriting'],
        },
      ],
      projects: [],
      learning: [],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: false,
        readinessTier: 'exploratory_trajectory',
        coreAlignmentSummary: 'Profile lacks relevant engineering or cloud infrastructure evidence.',
      },
      capabilityAlignments: [],
      evidenceGaps: [
        {
          capabilityName: 'Cloud Architecture',
          gapNature: 'missing_capability',
          reason: 'No evidence found in profile.',
          missingEvidenceType: 'learning',
        },
        {
          capabilityName: 'Distributed Systems',
          gapNature: 'missing_capability',
          reason: 'No evidence found in profile.',
          missingEvidenceType: 'learning',
        },
        {
          capabilityName: 'Kubernetes',
          gapNature: 'missing_capability',
          reason: 'No evidence found in profile.',
          missingEvidenceType: 'learning',
        },
      ],
      transferableCapabilities: [],
      developmentAreas: [
        {
          capabilityName: 'Cloud Architecture',
          priority: 'immediate',
          reason: 'Foundational prerequisite.',
          recommendedActionTitles: ['Complete Cloud Architecture Fundamentals Course'],
        },
      ],
      recommendedActions: [
        {
          id: 'act-learn-cloud',
          actionTitle: 'Complete Cloud Architecture Fundamentals Course',
          purpose: 'Establish foundational knowledge in cloud systems.',
          expectedEvidenceType: 'learning',
          category: 'course_credential',
          targetCapability: 'Cloud Architecture',
        },
      ],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-learn-cloud',
        actionTitle: 'Complete Cloud Architecture Fundamentals Course',
        targetCapability: 'Cloud Architecture',
        expectedEvidenceType: 'learning',
        reason: 'First foundational step before attempting project contributions.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed = validation.isValid && !mockOutput.decision.isRoleRelevant && mockOutput.capabilityAlignments.length === 0;

    results.push({
      testName: 'TEST 6: Insufficient evidence produces zero fabricated alignments',
      passed,
      message: passed ? 'Insufficient evidence correctly flagged without hallucinations.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 7: Role has multiple requirements with mixed evidence
  // -------------------------------------------------------------------------
  {
    const profile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Mixed Candidate',
        currentRole: 'Backend Developer',
        department: 'Engineering',
        yearsOfExperience: 4,
        careerInterestsSummary: 'Platform engineering',
      },
      workExperience: [
        {
          id: 'we-backend-exp',
          company: 'Tech Corp',
          role: 'Backend Developer',
          startDate: '2022',
          endDate: 'Present',
          isCurrent: true,
          responsibilities: 'Maintained cloud services on AWS.',
          achievements: 'Engineered REST endpoints.',
          technologies: ['AWS', 'Java', 'Cloud Architecture'],
        },
      ],
      projects: [],
      learning: [
        {
          id: 'learn-k8s',
          courseName: 'Kubernetes for Developers',
          provider: 'Udemy',
          topicsCovered: ['Pods', 'Deployments'],
          completionDate: '2024',
        },
      ],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const { input, evidenceIndex } = buildAuthoritativeEvidenceContext(profile, [], baseRole);

    const mockOutput: DecisionAgentOutput = {
      decision: {
        roleId: baseRole.id,
        roleTitle: baseRole.title,
        isRoleRelevant: true,
        readinessTier: 'aligned_with_development_areas',
        coreAlignmentSummary: 'Direct cloud work experience combined with Kubernetes learning exposure and distributed systems gap.',
      },
      capabilityAlignments: [
        {
          capabilityName: 'Cloud Architecture',
          alignmentType: 'required',
          validationStatus: 'experience_based',
          evidenceIds: ['we-backend-exp'],
          evidenceSufficiency: 'sufficient_production_evidence',
          reason: 'Supported by 2 years maintaining cloud services on AWS.',
        },
        {
          capabilityName: 'Kubernetes',
          alignmentType: 'required',
          validationStatus: 'not_assessed',
          evidenceIds: ['learn-k8s'],
          evidenceSufficiency: 'learning_exposure_only',
          reason: 'Coursework exposure recorded; requires production project deliverables.',
        },
      ],
      evidenceGaps: [
        {
          capabilityName: 'Distributed Systems',
          gapNature: 'missing_capability',
          reason: 'No direct or learning evidence found in profile.',
          missingEvidenceType: 'project',
        },
      ],
      transferableCapabilities: [],
      developmentAreas: [
        {
          capabilityName: 'Distributed Systems',
          priority: 'immediate',
          reason: 'Core requirement for Lead Platform role.',
          recommendedActionTitles: ['Build distributed message queue service'],
        },
      ],
      recommendedActions: [],
      roadmapMilestones: [],
      nextBestAction: {
        actionId: 'act-dist',
        actionTitle: 'Build distributed message queue service',
        targetCapability: 'Distributed Systems',
        expectedEvidenceType: 'project',
        reason: 'Bridge critical capability gap.',
      },
    };

    const validation = validateDecisionAgentOutput(mockOutput, evidenceIndex.validIds, baseRole.requiredSkills);
    const passed =
      validation.isValid &&
      mockOutput.capabilityAlignments.length === 2 &&
      mockOutput.capabilityAlignments[0].validationStatus === 'experience_based' &&
      mockOutput.capabilityAlignments[1].validationStatus === 'not_assessed' &&
      mockOutput.evidenceGaps.length === 1;

    results.push({
      testName: 'TEST 7: Multiple requirements evaluated with granular mixed evidence',
      passed,
      message: passed ? 'Requirement-by-requirement mixed evidence correctly evaluated.' : validation.errors.join('; '),
    });
  }

  // -------------------------------------------------------------------------
  // TEST 8: New evidence is added -> context updates dynamically
  // -------------------------------------------------------------------------
  {
    const initialProfile: EmployeeProfile = {
      basicInfo: {
        fullName: 'Dynamic Candidate',
        currentRole: 'Engineer',
        department: 'Engineering',
        yearsOfExperience: 3,
        careerInterestsSummary: '',
      },
      workExperience: [],
      projects: [],
      learning: [
        {
          id: 'learn-k8s-old',
          courseName: 'Kubernetes Intro',
          provider: 'Online',
          topicsCovered: ['Kubernetes'],
          completionDate: '2023',
        },
      ],
      certifications: [],
      learningActivities: [],
      careerInterests: { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
      lastUpdated: new Date().toISOString(),
    };

    const initialContext = buildAuthoritativeEvidenceContext(initialProfile, [], baseRole);

    // Employee finishes a major containerization project
    const updatedProfile: EmployeeProfile = {
      ...initialProfile,
      projects: [
        {
          id: 'proj-k8s-prod-cluster',
          projectName: 'Production Kubernetes Cluster Rollout',
          description: 'Designed zero-downtime cluster infrastructure.',
          employeeContribution: 'Built multi-cluster ingress and GitOps pipelines.',
          outcomeAchievement: 'Reduced deploy cycle from 3 hours to 4 minutes.',
          technologies: ['Kubernetes', 'Helm', 'ArgoCD'],
        },
      ],
      lastUpdated: new Date().toISOString(),
    };

    const updatedContext = buildAuthoritativeEvidenceContext(updatedProfile, [], baseRole);

    const initialHasProject = initialContext.evidenceIndex.validIds.has('proj-k8s-prod-cluster');
    const updatedHasProject = updatedContext.evidenceIndex.validIds.has('proj-k8s-prod-cluster');

    const passed = !initialHasProject && updatedHasProject;

    results.push({
      testName: 'TEST 8: Dynamic evidence addition regenerates authoritative index',
      passed,
      message: passed
        ? 'Authoritative evidence index dynamically updated with proj-k8s-prod-cluster.'
        : 'Failed to reflect newly added project evidence.',
    });
  }

  const passedCount = results.filter((r) => r.passed).length;
  return {
    total: results.length,
    passed: passedCount,
    results,
  };
}
