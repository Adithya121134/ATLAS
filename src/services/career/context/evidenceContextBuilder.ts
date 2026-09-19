import {
  EmployeeProfile,
  SkillProfileItem,
  EvidenceType,
  ValidationStatus,
} from '../../../types/employee';
import { CanonicalRole } from '../../../types/canonical';
import {
  DecisionAgentInput,
  EvidenceReference,
} from '../../../types/career';

/**
 * Authoritative Index of all canonical evidence items present in an employee profile.
 */
export interface AuthoritativeEvidenceIndex {
  /** Map of evidenceId -> canonical metadata */
  records: Map<string, EvidenceReference>;
  /** Fast lookup set of valid canonical evidence IDs */
  validIds: Set<string>;
  /** Evidence grouped by canonical type */
  byType: Record<EvidenceType, EvidenceReference[]>;
}

/**
 * Builds an authoritative evidence index and a token-controlled, privacy-aware DecisionAgentInput.
 * This ensures that the LLM only receives authorized, verified facts and can never fabricate evidence metadata.
 */
export function buildAuthoritativeEvidenceContext(
  profile: EmployeeProfile,
  skillsResult: SkillProfileItem[],
  role: CanonicalRole,
  careerContext?: {
    activeTargetRole?: string;
    completedMilestoneIds?: string[];
    priorGaps?: string[];
  }
): {
  input: DecisionAgentInput;
  evidenceIndex: AuthoritativeEvidenceIndex;
} {
  const records = new Map<string, EvidenceReference>();
  const byType: Record<EvidenceType, EvidenceReference[]> = {
    learning: [],
    work_experience: [],
    project: [],
    certification: [],
    activity: [],
    assessment: [],
  };

  // 1. Index Work Experiences (Type: work_experience)
  const workExpList = (profile.workExperience || []).map((we) => {
    const evId = we.id || `we_${Math.abs(hashStr(we.company + we.role))}`;
    const ref: EvidenceReference = {
      evidenceId: evId,
      evidenceType: 'work_experience',
      sourceTitle: `${we.role} at ${we.company}`,
      summarySnippet: `${we.responsibilities} ${we.achievements}`.trim(),
      dateOrPeriod: `${we.startDate} - ${we.endDate}`,
      nature: 'direct_evidence',
    };
    records.set(evId, ref);
    byType.work_experience.push(ref);

    return {
      id: evId,
      company: we.company,
      role: we.role,
      technologies: we.technologies || [],
      responsibilities: we.responsibilities || '',
      achievements: we.achievements || '',
      dateRange: `${we.startDate} - ${we.endDate}`,
    };
  });

  // 2. Index Projects & Deliverables (Type: project)
  const projList = (profile.projects || []).map((p) => {
    const evId = p.id || `proj_${Math.abs(hashStr(p.projectName))}`;
    const ref: EvidenceReference = {
      evidenceId: evId,
      evidenceType: 'project',
      sourceTitle: p.projectName,
      summarySnippet: `Contribution: ${p.employeeContribution}. Outcome: ${p.outcomeAchievement}`,
      nature: 'direct_evidence',
    };
    records.set(evId, ref);
    byType.project.push(ref);

    return {
      id: evId,
      projectName: p.projectName,
      contribution: p.employeeContribution || '',
      technologies: p.technologies || [],
      outcome: p.outcomeAchievement || '',
    };
  });

  // 3. Index Coursework & Learning (Type: learning)
  const learningList = (profile.learning || []).map((l) => {
    const evId = l.id || `learn_${Math.abs(hashStr(l.courseName))}`;
    const ref: EvidenceReference = {
      evidenceId: evId,
      evidenceType: 'learning',
      sourceTitle: `${l.courseName} (${l.provider})`,
      summarySnippet: `Topics covered: ${(l.topicsCovered || []).join(', ')}`,
      dateOrPeriod: l.completionDate,
      nature: 'direct_evidence',
    };
    records.set(evId, ref);
    byType.learning.push(ref);

    return {
      id: evId,
      courseName: l.courseName,
      provider: l.provider,
      topics: l.topicsCovered || [],
      completionDate: l.completionDate || '',
    };
  });

  // 4. Index Formal Certifications (Type: certification)
  const certList = (profile.certifications || []).map((c) => {
    const evId = c.id || `cert_${Math.abs(hashStr(c.certificationName))}`;
    const ref: EvidenceReference = {
      evidenceId: evId,
      evidenceType: 'certification',
      sourceTitle: `${c.certificationName} - ${c.issuingOrganization}`,
      summarySnippet: `Related skills: ${(c.relatedSkills || []).join(', ')}`,
      dateOrPeriod: c.issueDate,
      nature: 'direct_evidence',
    };
    records.set(evId, ref);
    byType.certification.push(ref);

    return {
      id: evId,
      name: c.certificationName,
      issuer: c.issuingOrganization,
      skills: c.relatedSkills || [],
      issueDate: c.issueDate || '',
    };
  });

  // 5. Index Learning Activities & Workshops (Type: activity)
  const actList = (profile.learningActivities || []).map((a) => {
    const evId = a.id || `act_${Math.abs(hashStr(a.title))}`;
    const ref: EvidenceReference = {
      evidenceId: evId,
      evidenceType: 'activity',
      sourceTitle: a.title,
      summarySnippet: a.description || `Platform: ${a.providerOrPlatform}`,
      dateOrPeriod: a.dateOrPeriod,
      nature: 'direct_evidence',
    };
    records.set(evId, ref);
    byType.activity.push(ref);

    return {
      id: evId,
      title: a.title,
      type: a.type,
      skills: a.technologiesOrSkills || [],
    };
  });

  // 6. Index Assessment Evidence from SkillProfileItems (Type: assessment)
  skillsResult.forEach((skill) => {
    if (skill.validationStatus === 'assessment_verified') {
      (skill.evidence || []).forEach((ev, idx) => {
        if (ev.type === 'assessment') {
          const evId = `assess_${skill.id}_${idx}`;
          const ref: EvidenceReference = {
            evidenceId: evId,
            evidenceType: 'assessment',
            sourceTitle: ev.sourceTitle || `${skill.name} Assessment Validation`,
            summarySnippet: ev.description,
            dateOrPeriod: ev.date,
            nature: 'direct_evidence',
          };
          records.set(evId, ref);
          byType.assessment.push(ref);
        }
      });
    }
  });

  const validIds = new Set(records.keys());

  const input: DecisionAgentInput = {
    employeeContext: {
      employeeId: profile.basicInfo.fullName
        ? `EMP-${Math.abs(hashStr(profile.basicInfo.fullName)) % 90000 + 10000}`
        : 'EMP-CURRENT',
      fullName: profile.basicInfo.fullName || 'Employee',
      currentRole: profile.basicInfo.currentRole || 'Unspecified Role',
      department: profile.basicInfo.department || 'Engineering',
      yearsOfExperience: profile.basicInfo.yearsOfExperience || 0,
      careerInterests: {
        desiredRoles: profile.careerInterests?.desiredRoles || [],
        preferredDomains: profile.careerInterests?.preferredDomains || [],
        skillsToDevelop: profile.careerInterests?.skillsToDevelop || [],
        summary: profile.basicInfo.careerInterestsSummary || '',
      },
      skills: skillsResult || [],
      evidenceInventory: {
        workExperience: workExpList,
        projects: projList,
        learning: learningList,
        certifications: certList,
        activities: actList,
      },
    },
    roleContext: {
      roleId: role.id,
      title: role.title,
      department: role.department,
      location: role.location,
      description: role.description,
      requiredCapabilities: role.requiredSkills || [],
      preferredCapabilities: role.preferredSkills || [],
      minExperienceYears: role.minExperienceYears || 0,
    },
    careerContext: careerContext || {
      activeTargetRole: profile.careerInterests?.desiredRoles?.[0],
    },
  };

  return {
    input,
    evidenceIndex: {
      records,
      validIds,
      byType,
    },
  };
}

function hashStr(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
