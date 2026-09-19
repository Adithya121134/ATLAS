import type {
  Employee,
  TalentMatch,
  TalentSearchFilters,
  AvailabilityStatus,
} from '@/types/hr';
import { mockEmployees } from '@/lib/mock-data/employees';

/**
 * AI-Assisted Talent Match Score
 * Heuristic scoring — NOT scientifically validated.
 * Weights: Required Skills 70%, Preferred Skills 20%, Experience 10%.
 * Availability is shown as a SEPARATE metric, not blended into the score.
 * Replace this function with an API call to the AI backend when ready.
 */
export function calculateTalentMatchScore(
  employee: Employee,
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
  ];

  // Required skill matching (70%)
  const matchedRequired = requiredSkills.filter((skill) =>
    employeeSkillNames.includes(skill.toLowerCase())
  );
  const missingSkills = requiredSkills.filter(
    (skill) => !employeeSkillNames.includes(skill.toLowerCase())
  );
  const requiredScore =
    requiredSkills.length > 0
      ? (matchedRequired.length / requiredSkills.length) * 100
      : 100;

  // Preferred skill matching (20%)
  const preferredMatches = preferredSkills.filter((skill) =>
    employeeSkillNames.includes(skill.toLowerCase())
  );
  const preferredScore =
    preferredSkills.length > 0
      ? (preferredMatches.length / preferredSkills.length) * 100
      : 100;

  // Experience (10%)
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

export function buildTalentMatchExplanation(
  employee: Employee,
  matchedSkills: string[],
  missingSkills: string[],
  experienceCompatibility: string,
  availabilityStatus: AvailabilityStatus
): { explanation: string; strengths: string[]; gaps: string[] } {
  const strengths: string[] = [];
  const gaps: string[] = [];

  if (matchedSkills.length > 0) {
    strengths.push(
      `Matches ${matchedSkills.length} required skill${matchedSkills.length > 1 ? 's' : ''}: ${matchedSkills.slice(0, 3).join(', ')}${matchedSkills.length > 3 ? ` +${matchedSkills.length - 3} more` : ''}.`
    );
  }
  if (experienceCompatibility === 'strong') {
    strengths.push(`${employee.experienceYears} years of experience exceeds the role requirement.`);
  } else if (experienceCompatibility === 'adequate') {
    strengths.push(`Experience level meets the role requirement.`);
  }
  if (employee.currentProjects.length === 0) {
    strengths.push('No current project commitments — can start immediately.');
  }

  if (missingSkills.length > 0) {
    gaps.push(`Missing required skills: ${missingSkills.join(', ')}.`);
  }
  if (experienceCompatibility === 'below_required') {
    gaps.push('Experience is below the minimum requirement for this role.');
  }
  if (availabilityStatus === 'fully_allocated') {
    gaps.push('Currently fully allocated with no available capacity.');
  } else if (availabilityStatus === 'partially_available') {
    const current = employee.currentProjects[0];
    if (current) gaps.push(`Currently ${current.allocation}% committed to "${current.name}".`);
  }

  const explanationParts: string[] = [];
  if (matchedSkills.length > 0) {
    explanationParts.push(`Strong alignment on ${matchedSkills.slice(0, 2).join(' and ')} experience.`);
  }
  if (missingSkills.length > 0) {
    explanationParts.push(`${missingSkills.slice(0, 2).join(' and ')} would need to be developed.`);
  }
  if (employee.currentProjects.length > 0) {
    explanationParts.push(`Current project commitments limit immediate availability.`);
  }

  return {
    explanation:
      explanationParts.join(' ') || 'Profile reviewed against role requirements.',
    strengths,
    gaps,
  };
}

export function searchTalent(filters: TalentSearchFilters): TalentMatch[] {
  const employees = mockEmployees;

  const results: TalentMatch[] = employees
    .map((employee) => {
      const {
        matchScore,
        skillMatchScore,
        matchedSkills,
        missingSkills,
        preferredMatches,
        experienceCompatibility,
      } = calculateTalentMatchScore(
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

      const { explanation, strengths, gaps } = buildTalentMatchExplanation(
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
      } as TalentMatch;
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
      if (b.skillMatchScore !== a.skillMatchScore)
        return b.skillMatchScore - a.skillMatchScore;
      return b.availabilityScore - a.availabilityScore;
    });

  return results;
}
