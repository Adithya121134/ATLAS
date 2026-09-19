import { EmployeeProfile, TalentIntelligenceResult } from '../types';
import { WorkforceMatch, WorkforceSearchResult } from '../agentTypes';
import { generateFallbackTalentIntelligence } from './talentDiscoveryAgent';
import { ORG_ROLES } from '../data/roleCatalog';
import { findMentionedKnownSkills, skillsEquivalent } from '../utils/skillNormalization';

// -----------------------------------------------------------------------
// Workforce Intelligence Agent
// Uses evidence-backed, sanitized employee profiles. For a broad workforce
// query it intentionally uses the deterministic talent extractor to avoid one
// Gemini call per employee. In a production system these talent profiles would
// normally be precomputed and persisted.
// -----------------------------------------------------------------------

const STOPWORDS = new Set([
  'find', 'employees', 'employee', 'suitable', 'for', 'our', 'with', 'and', 'who', 'has', 'have',
  'the', 'a', 'an', 'to', 'of', 'in', 'on', 'experience', 'project', 'people', 'staff', 'looking',
  'need', 'we', 'is', 'are', 'skills', 'skill', 'capability', 'capabilities', 'team', 'workforce',
]);

const KNOWN_SKILLS = Array.from(
  new Set(ORG_ROLES.flatMap((role) => [...role.requiredSkills, ...role.preferredSkills]))
);

export function extractRequestedSkills(request: string): string[] {
  const known = findMentionedKnownSkills(request, KNOWN_SKILLS);
  if (known.length > 0) return known;

  // Fallback for capabilities not yet represented in the role catalog.
  return Array.from(
    new Set(
      request
        .split(/[^a-zA-Z0-9+.#/]+/)
        .map((tok) => tok.trim())
        .filter((tok) => tok.length > 2 && !STOPWORDS.has(tok.toLowerCase()))
    )
  ).slice(0, 10);
}

function flattenSkills(talent: TalentIntelligenceResult) {
  return [
    ...talent.explicitTechnicalSkills,
    ...talent.domainSkills,
    ...talent.hiddenSkillsInferred,
    ...talent.transferableSkills,
  ];
}

async function ensureTalentProfile(employee: EmployeeProfile): Promise<TalentIntelligenceResult> {
  return generateFallbackTalentIntelligence(employee);
}

export async function runWorkforceIntelligenceAgent(
  request: string,
  employees: EmployeeProfile[]
): Promise<WorkforceSearchResult> {
  const requestedSkills = extractRequestedSkills(request);
  const relevantEmployees: WorkforceMatch[] = [];

  for (const employee of employees) {
    const talent = await ensureTalentProfile(employee);
    const flat = flattenSkills(talent);

    const matchingSkills = requestedSkills
      .map((requested) => {
        const match = flat.find((skill) => skillsEquivalent(skill.skill, requested));
        return match
          ? { skill: requested, proficiencyScore: match.proficiencyScore, evidence: match.evidence }
          : null;
      })
      .filter((value): value is NonNullable<typeof value> => Boolean(value));

    if (matchingSkills.length === 0) continue;

    const gaps = requestedSkills.filter(
      (requested) => !matchingSkills.some((match) => skillsEquivalent(match.skill, requested))
    );
    const averageEvidence = matchingSkills.reduce((sum, skill) => sum + skill.proficiencyScore, 0) / matchingSkills.length;

    relevantEmployees.push({
      employeeId: employee.id,
      employeeName: employee.name,
      matchingSkills,
      gaps,
      explanation: `${employee.name} has evidence for ${matchingSkills.length} of ${requestedSkills.length} requested capabilities (average evidence estimate ${Math.round(averageEvidence)}/100).`,
    });
  }

  relevantEmployees.sort((a, b) => {
    const coverageDiff = b.matchingSkills.length - a.matchingSkills.length;
    if (coverageDiff !== 0) return coverageDiff;
    const avg = (items: WorkforceMatch['matchingSkills']) =>
      items.length ? items.reduce((sum, skill) => sum + skill.proficiencyScore, 0) / items.length : 0;
    return avg(b.matchingSkills) - avg(a.matchingSkills);
  });

  return { request, requestedSkills, relevantEmployees };
}
