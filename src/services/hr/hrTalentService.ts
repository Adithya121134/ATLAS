import {
  CanonicalEmployee,
  CanonicalRole,
  CanonicalTalentMatch,
  TalentRadarCapability,
  Scenario,
  ScenarioResult,
  ScenarioTeamMember,
  TeamSkillCoverage,
  ScenarioRecommendation,
  WorkforceDashboardStats,
  WorkforceSkillStat,
  WorkforceGap,
  AvailabilityStatus,
} from '../../types/canonical';
import { talentStorageService } from '../storage/talentStorageService';

export interface TalentSearchFilters {
  roleId?: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minExperienceYears: number;
  departments?: string[];
  availability?: AvailabilityStatus[];
}

export function calculateCanonicalTalentMatchScore(
  employee: CanonicalEmployee,
  requiredSkills: string[],
  preferredSkills: string[],
  minExperienceYears: number
): {
  matchScore: number;
  skillMatchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  preferredMatches: string[];
  experienceCompatibility: 'strong' | 'adequate' | 'below_required';
} {
  const employeeSkillNames = [
    ...employee.skills.map((s) => s.name.toLowerCase()),
    ...employee.transferableSkills.map((s) => s.name.toLowerCase()),
    ...employee.hiddenCapabilities.map((s) => s.name.toLowerCase()),
    ...employee.workExperience.flatMap((w) => (w.technologies || []).map((t) => t.toLowerCase())),
    ...employee.projects.flatMap((p) => (p.technologies || []).map((t) => t.toLowerCase())),
  ];

  // Required skill matching (70%)
  const matchedRequired = requiredSkills.filter((req) =>
    employeeSkillNames.some((s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s))
  );
  const missingSkills = requiredSkills.filter(
    (req) => !employeeSkillNames.some((s) => s.includes(req.toLowerCase()) || req.toLowerCase().includes(s))
  );
  const requiredScore =
    requiredSkills.length > 0 ? (matchedRequired.length / requiredSkills.length) * 100 : 100;

  // Preferred skill matching (20%)
  const preferredMatches = preferredSkills.filter((pref) =>
    employeeSkillNames.some((s) => s.includes(pref.toLowerCase()) || pref.toLowerCase().includes(s))
  );
  const preferredScore =
    preferredSkills.length > 0 ? (preferredMatches.length / preferredSkills.length) * 100 : 100;

  // Experience compatibility (10%)
  let experienceCompatibility: 'strong' | 'adequate' | 'below_required';
  let experienceScore: number;
  if (employee.experienceYears >= minExperienceYears + 2) {
    experienceCompatibility = 'strong';
    experienceScore = 100;
  } else if (employee.experienceYears >= minExperienceYears) {
    experienceCompatibility = 'adequate';
    experienceScore = 75;
  } else {
    experienceCompatibility = 'below_required';
    experienceScore = Math.max(0, (employee.experienceYears / Math.max(minExperienceYears, 1)) * 50);
  }

  const skillMatchScore = Math.round(
    requiredScore * 0.7 + preferredScore * 0.2 + experienceScore * 0.1
  );

  return {
    matchScore: skillMatchScore,
    skillMatchScore,
    matchedSkills: matchedRequired,
    missingSkills,
    preferredMatches,
    experienceCompatibility,
  };
}

export function buildCanonicalTalentMatchExplanation(
  employee: CanonicalEmployee,
  matchedSkills: string[],
  missingSkills: string[],
  experienceCompatibility: string,
  availabilityStatus: AvailabilityStatus
): { explanation: string; strengths: string[]; gaps: string[] } {
  const strengths: string[] = [];
  const gaps: string[] = [];

  if (matchedSkills.length > 0) {
    strengths.push(
      `Demonstrated evidence in ${matchedSkills.length} required capability area${matchedSkills.length > 1 ? 's' : ''}: ${matchedSkills.slice(0, 3).join(', ')}.`
    );
  }
  if (experienceCompatibility === 'strong') {
    strengths.push(`${employee.experienceYears} years of verified experience exceeds the role requirements.`);
  } else if (experienceCompatibility === 'adequate') {
    strengths.push(`Experience level matches role baseline.`);
  }

  const verifiedSkillsCount = employee.skills.filter(
    (s) => s.validationStatus === 'assessment_verified' || s.validationStatus === 'outcome_verified'
  ).length;
  if (verifiedSkillsCount > 0) {
    strengths.push(`${verifiedSkillsCount} verified capabilities supported by AI validation or project deliverables.`);
  }

  if (missingSkills.length > 0) {
    gaps.push(`Gaps in required domain areas: ${missingSkills.join(', ')}.`);
  }
  if (experienceCompatibility === 'below_required') {
    gaps.push('Experience level is currently below the role prerequisite.');
  }
  if (availabilityStatus === 'fully_allocated') {
    gaps.push('Currently 100% committed to active projects.');
  } else if (availabilityStatus === 'partially_available') {
    const active = employee.currentProjects[0];
    if (active) gaps.push(`Currently allocated to "${active.name}" (${active.allocation}%).`);
  }

  const explanationParts: string[] = [];
  if (matchedSkills.length > 0) {
    explanationParts.push(`Solid evidence base in ${matchedSkills.slice(0, 2).join(' and ')}.`);
  }
  if (missingSkills.length > 0) {
    explanationParts.push(`Requires development in ${missingSkills.slice(0, 2).join(' and ')}.`);
  }
  if (employee.currentProjects.length > 0) {
    explanationParts.push(`Has active project commitments affecting immediate capacity.`);
  }

  return {
    explanation: explanationParts.join(' ') || 'Candidate evidence reviewed against role requirements.',
    strengths,
    gaps,
  };
}

export function searchCanonicalTalent(filters: TalentSearchFilters): CanonicalTalentMatch[] {
  const employees = talentStorageService.getEmployees();

  const results: CanonicalTalentMatch[] = employees
    .map((employee) => {
      const {
        matchScore,
        skillMatchScore,
        matchedSkills,
        missingSkills,
        preferredMatches,
        experienceCompatibility,
      } = calculateCanonicalTalentMatchScore(
        employee,
        filters.requiredSkills,
        filters.preferredSkills,
        filters.minExperienceYears
      );

      const availabilityStatus = employee.availability.status;
      const availabilityScore =
        availabilityStatus === 'available'
          ? 100
          : availabilityStatus === 'partially_available'
          ? 60
          : availabilityStatus === 'available_soon'
          ? 40
          : 10;

      const currentProject = employee.currentProjects[0];
      const upcomingProject = employee.upcomingProjects[0];

      const { explanation, strengths, gaps } = buildCanonicalTalentMatchExplanation(
        employee,
        matchedSkills,
        missingSkills,
        experienceCompatibility,
        availabilityStatus
      );

      return {
        employee,
        matchScore,
        matchedSkills,
        missingSkills,
        preferredMatches,
        experienceCompatibility,
        availabilityStatus,
        currentProject: currentProject?.name,
        upcomingProject: upcomingProject?.name,
        explanation,
        strengths,
        gaps,
        skillMatchScore,
        availabilityScore,
      };
    })
    .filter((result) => {
      if (filters.departments && filters.departments.length > 0) {
        if (!filters.departments.includes(result.employee.department)) return false;
      }
      if (filters.availability && filters.availability.length > 0) {
        if (!filters.availability.includes(result.availabilityStatus)) return false;
      }
      if (filters.requiredSkills.length > 0 && result.skillMatchScore < 10) return false;
      return true;
    })
    .sort((a, b) => {
      if (b.skillMatchScore !== a.skillMatchScore) return b.skillMatchScore - a.skillMatchScore;
      return b.availabilityScore - a.availabilityScore;
    });

  return results;
}

export function buildCanonicalTalentRadar(): TalentRadarCapability[] {
  const employees = talentStorageService.getEmployees();
  const capabilityMap = new Map<string, TalentRadarCapability['employees']>();

  employees.forEach((employee) => {
    const allCaps = [
      ...employee.hiddenCapabilities,
      ...employee.transferableSkills,
      ...employee.potentialCapabilities,
    ];

    allCaps.forEach((cap) => {
      if (!capabilityMap.has(cap.name)) {
        capabilityMap.set(cap.name, []);
      }
      capabilityMap.get(cap.name)!.push({
        employeeId: employee.id,
        name: employee.name,
        currentRole: employee.currentRole,
        department: employee.department,
        confidence: cap.confidence,
        evidence: cap.evidence,
        availability: employee.availability.status,
        currentProject: employee.currentProjects[0]?.name,
        upcomingProject: employee.upcomingProjects[0]?.name,
      });
    });
  });

  const result: TalentRadarCapability[] = [];
  capabilityMap.forEach((radarEmployees, capabilityName) => {
    const avgConfidence =
      radarEmployees.reduce((sum, e) => sum + e.confidence, 0) / radarEmployees.length;

    result.push({
      name: capabilityName,
      type: 'hidden',
      employeeCount: radarEmployees.length,
      averageConfidence: Math.round(avgConfidence),
      description: `Discovered through verified project deliverables and responsibilities across workforce.`,
      employees: radarEmployees,
    });
  });

  return result.sort((a, b) => b.employeeCount - a.employeeCount);
}

export function runCanonicalScenarioSimulation(scenario: Scenario): ScenarioResult {
  const employees = talentStorageService.getEmployees();
  const allSkills = [...scenario.requiredSkills, ...scenario.preferredSkills];

  const scored: ScenarioTeamMember[] = employees
    .map((employee) => {
      const { matchScore, matchedSkills } = calculateCanonicalTalentMatchScore(
        employee,
        scenario.requiredSkills,
        scenario.preferredSkills,
        0
      );

      const matchedCapabilities = [
        ...scenario.requiredCapabilities,
        ...scenario.preferredCapabilities,
      ].filter((cap) =>
        [
          ...employee.hiddenCapabilities,
          ...employee.transferableSkills,
          ...employee.potentialCapabilities,
        ].some((c) => c.name.toLowerCase() === cap.toLowerCase())
      );

      const availabilityBonus =
        employee.availability.status === 'available'
          ? 10
          : employee.availability.status === 'partially_available'
          ? 5
          : 0;

      const contributionScore = Math.min(
        100,
        Math.round(matchScore * 0.85 + availabilityBonus + matchedCapabilities.length * 3)
      );

      return {
        employee,
        contributionScore,
        recommendedContribution: `Contributes ${employee.currentRole} expertise with verified experience in ${matchedSkills.slice(0, 2).join(', ') || 'core deliverables'}.`,
        matchedSkills,
        matchedCapabilities,
        availability: employee.availability.status,
        availabilityNote:
          employee.availability.status === 'available'
            ? 'Fully available — immediate capacity.'
            : `${employee.availability.availableCapacity}% capacity free.`,
        currentCommitment: employee.currentProjects[0]?.name,
        upcomingCommitment: employee.upcomingProjects[0]?.name,
      };
    })
    .filter((m) => m.contributionScore > 10)
    .sort((a, b) => b.contributionScore - a.contributionScore);

  const recommendedTeam = scored.slice(0, scenario.desiredTeamSize);

  const teamSkillCoverage: TeamSkillCoverage[] = allSkills.map((skill) => {
    const coveredBy = recommendedTeam
      .filter((m) => m.matchedSkills.includes(skill))
      .map((m) => m.employee.name);
    return { skill, covered: coveredBy.length > 0, coveredBy };
  });

  const coveredCount = teamSkillCoverage.filter((s) => s.covered).length;
  const coveragePercentage =
    allSkills.length > 0 ? Math.round((coveredCount / allSkills.length) * 100) : 100;

  const skillGaps = teamSkillCoverage.filter((s) => !s.covered).map((s) => s.skill);

  const availabilityConflicts = recommendedTeam
    .filter((m) => m.availability === 'fully_allocated' || m.currentCommitment)
    .map(
      (m) =>
        `${m.employee.name} has active project commitments (${m.currentCommitment || 'allocated'}).`
    );

  const insights: string[] = [
    `Recommended internal team covers ${coveragePercentage}% of project capability requirements.`,
  ];
  if (skillGaps.length > 0) {
    insights.push(`Skill gaps identified in: ${skillGaps.join(', ')}.`);
  }

  const recommendations: ScenarioRecommendation[] = [];
  if (skillGaps.length > 0) {
    recommendations.push({
      type: 'upskill',
      title: 'Targeted Internal Upskilling',
      description: `Upskill internal colleagues in ${skillGaps[0]} using AI validation lab.`,
      targetSkill: skillGaps[0],
    });
  }
  recommendations.push({
    type: 'more_internal',
    title: 'Explore Talent Radar Signals',
    description: 'Check transferable capabilities for additional cross-functional contributors.',
  });

  return {
    scenario,
    recommendedTeam,
    teamSkillCoverage,
    coveragePercentage,
    skillGaps,
    availabilityConflicts,
    insights,
    recommendations,
  };
}

export function getCanonicalWorkforceDashboardStats(): WorkforceDashboardStats {
  const employees = talentStorageService.getEmployees();
  const roles = talentStorageService.getRoles();

  const skillCounts = new Map<string, number>();
  employees.forEach((emp) => {
    emp.skills.forEach((s) => {
      const current = skillCounts.get(s.name) || 0;
      skillCounts.set(s.name, current + 1);
    });
  });

  const topSkills: WorkforceSkillStat[] = Array.from(skillCounts.entries())
    .map(([skill, employeeCount]) => ({
      skill,
      employeeCount,
      percentage: employees.length > 0 ? Math.round((employeeCount / employees.length) * 100) : 0,
    }))
    .sort((a, b) => b.employeeCount - a.employeeCount);

  const openInternalRoles = roles.filter((r) => r.status === 'open').length;

  const emergingGaps: WorkforceGap[] = [
    {
      skill: 'Kubernetes & Container Orchestration',
      currentCount: skillCounts.get('Kubernetes') || 0,
      requiredCount: 5,
      gap: Math.max(0, 5 - (skillCounts.get('Kubernetes') || 0)),
      severity: 'high',
      suggestedAction: 'Offer cloud validation roadmap for backend engineers.',
    },
    {
      skill: 'Distributed Systems & Kafka',
      currentCount: skillCounts.get('Kafka') || 0,
      requiredCount: 4,
      gap: Math.max(0, 4 - (skillCounts.get('Kafka') || 0)),
      severity: 'medium',
      suggestedAction: 'Match engineers with high Go / Java proficiency to streaming projects.',
    },
  ];

  return {
    totalEmployees: employees.length,
    skillsIdentified: skillCounts.size,
    openInternalRoles,
    criticalSkillGaps: emergingGaps.filter((g) => g.gap > 0).length,
    skillDistribution: topSkills.slice(0, 6),
    topSkills: topSkills.slice(0, 8),
    emergingGaps,
    workforceInsight:
      employees.length > 0
        ? `Workforce capability coverage is highest in ${topSkills[0]?.skill || 'core engineering'} (${topSkills[0]?.employeeCount || 0} employees).`
        : 'Workforce intelligence will dynamically update as employees verify capabilities and evidence.',
  };
}
