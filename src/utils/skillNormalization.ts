const ALIAS_GROUPS: string[][] = [
  ['aws', 'amazon web services'],
  ['k8s', 'kubernetes'],
  ['ml', 'machine learning'],
  ['genai', 'generative ai', 'generative artificial intelligence'],
  ['llm', 'llms', 'large language model', 'large language models'],
  ['ci/cd', 'cicd', 'continuous integration', 'continuous deployment'],
  ['data pipeline', 'data pipelines', 'etl', 'elt'],
  ['cloud architecture', 'cloud solutions architecture'],
  ['team leadership', 'leadership', 'technical leadership'],
  ['stakeholder alignment', 'stakeholder communication', 'cross-functional technical communication'],
  ['mlops', 'machine learning operations'],
  ['docker', 'containerization', 'containers'],
  ['sre', 'site reliability engineering', 'site reliability engineer'],
];

const aliasToCanonical = new Map<string, string>();
for (const group of ALIAS_GROUPS) {
  const canonical = group[0];
  for (const alias of group) aliasToCanonical.set(alias, canonical);
}

export function normalizeSkillName(name: string): string {
  const normalized = String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[._-]+/g, ' ')
    .replace(/\s+/g, ' ');
  return aliasToCanonical.get(normalized) || normalized;
}

export function skillsEquivalent(a: string, b: string): boolean {
  const left = normalizeSkillName(a);
  const right = normalizeSkillName(b);
  if (left === right) return true;
  if (Math.min(left.length, right.length) < 4) return false;
  return left.includes(right) || right.includes(left);
}


function containsAlias(text: string, alias: string): boolean {
  const lowerAlias = alias.toLowerCase();
  if (/^[a-z0-9]+$/.test(lowerAlias) && lowerAlias.length <= 4) {
    const escaped = lowerAlias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(text);
  }
  return text.includes(lowerAlias);
}

function addEquivalentSafe(results: Set<string>, candidate: string): void {
  if (![...results].some((existing) => skillsEquivalent(existing, candidate))) results.add(candidate);
}

export function findMentionedKnownSkills(text: string, knownSkills: string[]): string[] {
  const lower = text.toLowerCase();
  const results = new Set<string>();

  for (const skill of knownSkills) {
    const canonical = normalizeSkillName(skill);
    const group = ALIAS_GROUPS.find((aliases) => aliases.includes(canonical));
    const aliases = [skill.toLowerCase(), ...(group || [])];
    if (aliases.some((alias) => containsAlias(lower, alias))) addEquivalentSafe(results, skill);
  }

  // Preserve useful capabilities that are not represented in the role catalog.
  for (const group of ALIAS_GROUPS) {
    if (!group.some((alias) => containsAlias(lower, alias))) continue;
    const catalogName = knownSkills.find((skill) => skillsEquivalent(skill, group[0]));
    addEquivalentSafe(results, catalogName || group[0]);
  }

  return Array.from(results);
}
