import { OrgRole, RoleMatchResult, SkillGapAnalysis, SkillGapItem } from '../agentTypes';

// -----------------------------------------------------------------------
// Skill Gap Agent
// Uses the deterministic RoleMatchResult so gap analysis and role scoring
// stay aligned. Required matched skills count as 1.0, partial skills as
// 0.5, and missing required skills as 0.0 for readiness estimation.
// -----------------------------------------------------------------------

export function runSkillGapAgent(role: OrgRole, roleMatch: RoleMatchResult): SkillGapAnalysis {
  const matchedNames = new Set(roleMatch.matchedSkills.map((s) => s.skill));
  const partialNames = new Set(roleMatch.partialSkills.map((s) => s.skill));

  const missingRequired = role.requiredSkills.filter((s) => roleMatch.missingSkills.includes(s));
  const missingPreferred = role.preferredSkills.filter((s) => roleMatch.missingSkills.includes(s));

  const missingSkills: SkillGapItem[] = [
    ...missingRequired.map((skill) => ({ skill, priority: 'required' as const })),
    ...missingPreferred.map((skill) => ({ skill, priority: 'preferred' as const })),
  ];

  const partialAsGaps: SkillGapItem[] = roleMatch.partialSkills.map((s) => ({
    skill: s.skill,
    priority: role.requiredSkills.includes(s.skill) ? ('required' as const) : ('preferred' as const),
    proficiencyScore: s.proficiencyScore,
    evidence: s.evidence,
  }));

  const priorityGaps = [
    ...missingSkills.filter((g) => g.priority === 'required'),
    ...partialAsGaps.filter((g) => g.priority === 'required'),
  ];

  const requiredTotal = role.requiredSkills.length || 1;
  const requiredCoverageUnits = role.requiredSkills.reduce((total, skill) => {
    if (matchedNames.has(skill)) return total + 1;
    if (partialNames.has(skill)) return total + 0.5;
    return total;
  }, 0);
  const readinessEstimate = Math.round((requiredCoverageUnits / requiredTotal) * 100);

  return {
    targetRoleId: role.roleId,
    targetRoleTitle: role.title,
    existingSkills: roleMatch.matchedSkills,
    partialSkills: roleMatch.partialSkills,
    missingSkills: [...missingSkills, ...partialAsGaps],
    priorityGaps,
    readinessEstimate,
    evidence: roleMatch.evidence,
  };
}
