import { TalentIntelligenceResult } from '../types';
import { OrgRole, RoleMatchResult, SkillEvidenceRef } from '../agentTypes';
import { ORG_ROLES } from '../data/roleCatalog';
import { skillsEquivalent } from '../utils/skillNormalization';

// -----------------------------------------------------------------------
// Role Matching Agent
//
// Scoring is fully deterministic (no LLM-invented percentages), based on:
//   - required skill coverage   (weight 0.55)
//   - preferred skill coverage  (weight 0.25)
//   - evidence strength         (weight 0.20, avg proficiency of matches)
// Gemini is not used for scoring at all here — only the orchestrator's
// Career Assistant Agent uses Gemini to phrase explanations from these
// deterministic numbers, so the "no invented match percentages" rule
// cannot be violated even when the API key is configured.
// -----------------------------------------------------------------------

interface FlatSkill {
  name: string;
  proficiencyScore: number;
  evidence: string;
}

function flattenTalentSkills(talent: TalentIntelligenceResult): FlatSkill[] {
  const out: FlatSkill[] = [];
  const push = (skill: string, proficiencyScore: number, evidence: string) => {
    if (!skill) return;
    out.push({ name: skill, proficiencyScore, evidence });
  };
  (talent.explicitTechnicalSkills || []).forEach((s) => push(s.skill, s.proficiencyScore, s.evidence));
  (talent.domainSkills || []).forEach((s) => push(s.skill, s.proficiencyScore, s.evidence));
  (talent.hiddenSkillsInferred || []).forEach((s) => push(s.skill, s.proficiencyScore, s.evidence));
  (talent.transferableSkills || []).forEach((s) => push(s.skill, s.proficiencyScore, s.evidence));
  return out;
}

function findSkillMatch(skillName: string, flatSkills: FlatSkill[]): FlatSkill | undefined {
  return flatSkills.find((skill) => skillsEquivalent(skill.name, skillName));
}

export function scoreRoleMatch(talent: TalentIntelligenceResult, role: OrgRole): RoleMatchResult {
  const flatSkills = flattenTalentSkills(talent);

  const matchedSkills: SkillEvidenceRef[] = [];
  const partialSkills: SkillEvidenceRef[] = [];
  const missingSkills: string[] = [];

  const evaluate = (skillName: string): 'matched' | 'partial' | 'missing' => {
    const match = findSkillMatch(skillName, flatSkills);
    if (!match) return 'missing';
    if (match.proficiencyScore >= 60) {
      matchedSkills.push({ skill: skillName, proficiencyScore: match.proficiencyScore, evidence: match.evidence });
      return 'matched';
    }
    partialSkills.push({ skill: skillName, proficiencyScore: match.proficiencyScore, evidence: match.evidence });
    return 'partial';
  };

  let requiredHit = 0;
  role.requiredSkills.forEach((skill) => {
    const status = evaluate(skill);
    if (status === 'matched') requiredHit += 1;
    else if (status === 'partial') requiredHit += 0.5;
    else missingSkills.push(skill);
  });

  let preferredHit = 0;
  role.preferredSkills.forEach((skill) => {
    const status = evaluate(skill);
    if (status === 'matched') preferredHit += 1;
    else if (status === 'partial') preferredHit += 0.5;
    else missingSkills.push(skill);
  });

  const requiredCoverage = role.requiredSkills.length > 0 ? requiredHit / role.requiredSkills.length : 1;
  const preferredCoverage = role.preferredSkills.length > 0 ? preferredHit / role.preferredSkills.length : 1;
  const allMatched = [...matchedSkills, ...partialSkills];
  const evidenceStrength =
    allMatched.length > 0 ? allMatched.reduce((sum, s) => sum + s.proficiencyScore, 0) / allMatched.length / 100 : 0;

  const matchScore = Math.round((requiredCoverage * 0.55 + preferredCoverage * 0.25 + evidenceStrength * 0.2) * 100);

  const explanation =
    matchedSkills.length > 0
      ? `Matches ${matchedSkills.length} of ${role.requiredSkills.length + role.preferredSkills.length} target skills for ${role.title}, with required-skill coverage at ${Math.round(requiredCoverage * 100)}%.`
      : `Limited overlap found with ${role.title} requirements based on current evidence.`;

  return {
    roleId: role.roleId,
    title: role.title,
    department: role.department,
    matchScore,
    matchedSkills,
    partialSkills,
    missingSkills: Array.from(new Set(missingSkills)),
    evidence: allMatched.map((s) => s.evidence),
    explanation,
  };
}

export async function runRoleMatchingAgent(
  talent: TalentIntelligenceResult,
  roles: OrgRole[] = ORG_ROLES
): Promise<RoleMatchResult[]> {
  return roles
    .map((role) => scoreRoleMatch(talent, role))
    .sort((a, b) => b.matchScore - a.matchScore);
}
