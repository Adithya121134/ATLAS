import type {
  Scenario,
  ScenarioResult,
  ScenarioTeamMember,
  TeamSkillCoverage,
  ScenarioRecommendation,
  Employee,
} from '@/types/hr';
import { mockEmployees } from '@/lib/mock-data/employees';
import { calculateTalentMatchScore } from './talent-search';

/**
 * Scenario Simulator — recommends an internal team for a future project.
 * AI-assisted project staffing simulation — NOT scientifically optimized.
 * Replace with AI/API implementation when ready.
 */
export function runScenarioSimulation(scenario: Scenario): ScenarioResult {
  const allSkills = [...scenario.requiredSkills, ...scenario.preferredSkills];

  const scored: ScenarioTeamMember[] = mockEmployees
    .map((employee) => {
      const { matchScore, matchedSkills, preferredMatches } = calculateTalentMatchScore(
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
          : employee.availability.status === 'available_soon'
          ? 3
          : 0;

      const contributionScore = Math.min(
        100,
        Math.round(matchScore * 0.85 + availabilityBonus + matchedCapabilities.length * 3)
      );

      const currentProject = employee.currentProjects[0];
      const upcomingProject = employee.upcomingProjects[0];

      return {
        employee,
        contributionScore,
        recommendedContribution: buildContributionDescription(
          employee,
          matchedSkills,
          matchedCapabilities
        ),
        matchedSkills,
        matchedCapabilities,
        availability: employee.availability.status,
        availabilityNote: buildAvailabilityNote(employee),
        currentCommitment: currentProject
          ? `${currentProject.name} (${currentProject.allocation}%)`
          : undefined,
        upcomingCommitment: upcomingProject
          ? `${upcomingProject.name} (${upcomingProject.allocation}%)`
          : undefined,
      } as ScenarioTeamMember;
    })
    .filter((m) => m.contributionScore > 15)
    .sort((a, b) => b.contributionScore - a.contributionScore);

  const recommendedTeam = selectTeam(scored, scenario);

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
        `${m.employee.name} has limited availability${m.currentCommitment ? ` — currently committed to ${m.currentCommitment}` : ''}.`
    );

  const insights = buildInsights(recommendedTeam, coveragePercentage, skillGaps, availabilityConflicts);
  const recommendations = buildRecommendations(skillGaps);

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

function selectTeam(scored: ScenarioTeamMember[], scenario: Scenario): ScenarioTeamMember[] {
  const selected: ScenarioTeamMember[] = [];
  const coveredSkills = new Set<string>();
  const targetSize = scenario.desiredTeamSize;

  for (const member of scored) {
    if (selected.length >= targetSize) break;
    const newSkills = member.matchedSkills.filter((s) => !coveredSkills.has(s));
    if (newSkills.length > 0 || selected.length < Math.ceil(targetSize / 2)) {
      selected.push(member);
      newSkills.forEach((s) => coveredSkills.add(s));
    }
  }

  for (const member of scored) {
    if (selected.length >= targetSize) break;
    if (!selected.find((s) => s.employee.id === member.employee.id)) {
      selected.push(member);
    }
  }

  return selected.slice(0, targetSize);
}

function buildContributionDescription(
  employee: Employee,
  matchedSkills: string[],
  matchedCapabilities: string[]
): string {
  const parts: string[] = [];
  if (matchedSkills.length > 0) {
    parts.push(`${matchedSkills.slice(0, 2).join(' and ')} implementation`);
  }
  if (
    matchedCapabilities.includes('Technical Leadership') ||
    matchedCapabilities.includes('Leadership')
  ) {
    parts.push('technical leadership and team coordination');
  }
  if (
    matchedCapabilities.includes('Product Thinking') ||
    matchedCapabilities.includes('Product Strategy')
  ) {
    parts.push('product guidance and customer insight');
  }
  if (matchedCapabilities.includes('Mentoring')) {
    parts.push('knowledge transfer and team mentoring');
  }
  return parts.length > 0
    ? parts.join(', ').replace(/^./, (c) => c.toUpperCase())
    : `Contributes ${employee.currentRole} expertise to the project.`;
}

function buildAvailabilityNote(employee: Employee): string {
  const { status, currentAllocation, availableCapacity } = employee.availability;
  if (status === 'available') return 'Fully available — no current project commitments.';
  if (status === 'fully_allocated')
    return `Currently fully allocated (${currentAllocation}%). Not available until projects complete.`;
  if (status === 'partially_available')
    return `${availableCapacity}% capacity available. Currently ${currentAllocation}% committed.`;
  if (status === 'available_soon')
    return `Currently unallocated but has an upcoming project commitment starting soon.`;
  return '';
}

function buildInsights(
  team: ScenarioTeamMember[],
  coverage: number,
  gaps: string[],
  conflicts: string[]
): string[] {
  const insights: string[] = [];
  insights.push(`Recommended team covers ${coverage}% of the required capabilities for this project.`);
  if (conflicts.length > 0) {
    insights.push(
      `${conflicts.length} team member${conflicts.length > 1 ? 's have' : ' has'} limited availability due to existing project commitments.`
    );
  }
  if (gaps.length > 0) {
    insights.push(
      `${gaps.join(', ')} ${gaps.length === 1 ? 'is' : 'are'} not currently covered by available internal talent.`
    );
  }
  const fullyAvailable = team.filter((m) => m.availability === 'available').length;
  if (fullyAvailable === team.length) {
    insights.push('All recommended team members are fully available for this project.');
  } else if (fullyAvailable > 0) {
    insights.push(`${fullyAvailable} of ${team.length} recommended members are immediately available.`);
  }
  return insights;
}

function buildRecommendations(skillGaps: string[]): ScenarioRecommendation[] {
  const recs: ScenarioRecommendation[] = [];
  if (skillGaps.length > 0) {
    recs.push({
      type: 'upskill',
      title: 'Upskill Existing Employees',
      description: `Consider upskilling team members in ${skillGaps.slice(0, 2).join(' and ')} to close identified gaps before the project starts.`,
      targetSkill: skillGaps[0],
    });
    recs.push({
      type: 'internal_mentor',
      title: 'Assign Internal Mentor',
      description: `Identify an internal expert in ${skillGaps[0]} who can mentor the team and accelerate skill development.`,
      targetSkill: skillGaps[0],
    });
    recs.push({
      type: 'external_hire',
      title: 'Consider External Hiring',
      description: `If upskilling is not feasible within the project timeline, consider hiring a specialist in ${skillGaps.slice(0, 2).join(' / ')}.`,
      targetSkill: skillGaps[0],
    });
  }
  recs.push({
    type: 'more_internal',
    title: 'Find More Internal Talent',
    description: 'Run an expanded talent search to discover additional internal candidates not yet surfaced.',
  });
  return recs;
}
