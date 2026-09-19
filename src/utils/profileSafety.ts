import { createHash } from 'node:crypto';
import { EmployeeProfile } from '../types';

const MAX_TEXT = 5000;
const MAX_SHORT_TEXT = 500;
const MAX_ITEMS = 100;

function cleanString(value: unknown, max = MAX_TEXT): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, max);
}

function cleanNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function cleanStringArray(value: unknown, maxItems = MAX_ITEMS): string[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, maxItems).map((item) => cleanString(item, MAX_SHORT_TEXT)).filter(Boolean);
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

export function validateEmployeeProfile(employeeData: unknown): string | null {
  if (!isPlainObject(employeeData)) return 'Invalid employee profile payload.';

  const currentRole = employeeData.currentRole;
  if (!isPlainObject(currentRole) || typeof currentRole.title !== 'string' || !currentRole.title.trim()) {
    return 'Employee profile is missing a valid currentRole.title.';
  }

  const arrayFields = ['workExperience', 'projects', 'achievements', 'certifications', 'courses', 'learningActivities'];
  for (const field of arrayFields) {
    const value = employeeData[field];
    if (value !== undefined && !Array.isArray(value)) return `Field "${field}" must be an array if provided.`;
  }

  if (employeeData.careerInterests !== undefined && !isPlainObject(employeeData.careerInterests)) {
    return 'Field "careerInterests" must be an object if provided.';
  }

  const validateObjectArray = (field: string, requiredKeys: string[]): string | null => {
    const value = employeeData[field];
    if (!Array.isArray(value)) return null;
    for (let i = 0; i < value.length; i += 1) {
      if (!isPlainObject(value[i])) return `Field "${field}[${i}]" must be an object.`;
      for (const key of requiredKeys) {
        if (value[i][key] !== undefined && typeof value[i][key] !== 'string' && typeof value[i][key] !== 'number') {
          return `Field "${field}[${i}].${key}" has an invalid type.`;
        }
      }
    }
    return null;
  };

  return (
    validateObjectArray('workExperience', ['company', 'role', 'duration']) ||
    validateObjectArray('projects', ['name', 'role', 'description']) ||
    validateObjectArray('certifications', ['name', 'issuer', 'year']) ||
    validateObjectArray('courses', ['title', 'provider', 'completionYear']) ||
    validateObjectArray('learningActivities', ['activity', 'description'])
  );
}

/**
 * Builds a strict allow-listed employee profile before any data is persisted
 * or sent to Gemini. Unknown fields (including accidental sensitive fields)
 * are intentionally discarded.
 */
export function sanitizeEmployeeProfile(input: unknown): EmployeeProfile {
  const validationError = validateEmployeeProfile(input);
  if (validationError) throw new Error(validationError);

  const raw = input as Record<string, any>;
  const role = raw.currentRole || {};
  const interests = isPlainObject(raw.careerInterests) ? raw.careerInterests : {};

  return {
    id: cleanString(raw.id, MAX_SHORT_TEXT) || 'employee',
    name: cleanString(raw.name, MAX_SHORT_TEXT) || 'Employee',
    currentRole: {
      title: cleanString(role.title, MAX_SHORT_TEXT),
      department: cleanString(role.department, MAX_SHORT_TEXT),
      level: cleanString(role.level, MAX_SHORT_TEXT),
      tenureYears: cleanNumber(role.tenureYears, 0),
      summary: cleanString(role.summary),
    },
    workExperience: (Array.isArray(raw.workExperience) ? raw.workExperience : []).slice(0, MAX_ITEMS).map((item: any) => ({
      company: cleanString(item?.company, MAX_SHORT_TEXT),
      role: cleanString(item?.role, MAX_SHORT_TEXT),
      duration: cleanString(item?.duration, MAX_SHORT_TEXT),
      responsibilities: cleanStringArray(item?.responsibilities),
      quantifiedImpact: cleanStringArray(item?.quantifiedImpact),
    })),
    projects: (Array.isArray(raw.projects) ? raw.projects : []).slice(0, MAX_ITEMS).map((item: any) => ({
      name: cleanString(item?.name, MAX_SHORT_TEXT),
      role: cleanString(item?.role, MAX_SHORT_TEXT),
      technologies: cleanStringArray(item?.technologies),
      description: cleanString(item?.description),
      scaleAndComplexity: cleanString(item?.scaleAndComplexity),
      businessOutcome: cleanString(item?.businessOutcome),
    })),
    achievements: cleanStringArray(raw.achievements),
    certifications: (Array.isArray(raw.certifications) ? raw.certifications : []).slice(0, MAX_ITEMS).map((item: any) => ({
      name: cleanString(item?.name, MAX_SHORT_TEXT),
      issuer: cleanString(item?.issuer, MAX_SHORT_TEXT),
      year: Math.round(cleanNumber(item?.year, 0)),
    })),
    courses: (Array.isArray(raw.courses) ? raw.courses : []).slice(0, MAX_ITEMS).map((item: any) => ({
      title: cleanString(item?.title, MAX_SHORT_TEXT),
      provider: cleanString(item?.provider, MAX_SHORT_TEXT),
      completionYear: Math.round(cleanNumber(item?.completionYear, 0)),
      keyTopics: cleanStringArray(item?.keyTopics),
    })),
    learningActivities: (Array.isArray(raw.learningActivities) ? raw.learningActivities : []).slice(0, MAX_ITEMS).map((item: any) => ({
      activity: cleanString(item?.activity, MAX_SHORT_TEXT),
      description: cleanString(item?.description),
    })),
    careerInterests: {
      targetDirections: cleanStringArray((interests as any).targetDirections),
      aspirationalAreas: cleanStringArray((interests as any).aspirationalAreas),
      preferredLearningDomains: cleanStringArray((interests as any).preferredLearningDomains),
    },
  };
}

export function employeeProfileFingerprint(profile: EmployeeProfile): string {
  return createHash('sha256').update(JSON.stringify(profile)).digest('hex');
}
