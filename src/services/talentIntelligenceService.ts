import {
  EmployeeProfile,
  SkillAnalysisResult,
  InternalRoleOpportunity,
  SkillGapItem,
  CareerRoadmapItem,
} from '../types/employee';

/**
 * Standard Enterprise Role Catalog.
 * Used as organizational benchmark roles to match against employee evidence.
 */
interface EnterpriseRoleBenchmark {
  id: string;
  title: string;
  department: string;
  location: string;
  description: string;
  requiredSkills: string[];
  recommendedSkills: string[];
}

const ENTERPRISE_BENCHMARK_ROLES: EnterpriseRoleBenchmark[] = [
  {
    id: 'role-backend-eng',
    title: 'Senior Backend Engineer',
    department: 'Core Platform Engineering',
    location: 'Hybrid / Distributed',
    description: 'Design and operate high-throughput distributed microservices, streaming ingestion pipelines, and resilient storage architectures.',
    requiredSkills: ['java', 'go', 'python', 'kafka', 'distributed systems', 'sql', 'microservices'],
    recommendedSkills: ['kubernetes', 'redis', 'cloud', 'system design'],
  },
  {
    id: 'role-cloud-infra',
    title: 'Cloud Infrastructure & SRE Specialist',
    department: 'Infrastructure Operations',
    location: 'Hybrid / Cloud Tech Center',
    description: 'Lead enterprise infrastructure reliability, multi-region container orchestration, and continuous delivery security.',
    requiredSkills: ['cloud', 'aws', 'docker', 'kubernetes', 'terraform', 'linux'],
    recommendedSkills: ['go', 'observability', 'networking', 'kafka'],
  },
  {
    id: 'role-ml-platform',
    title: 'Machine Learning Platform Engineer',
    department: 'Applied AI & Analytics',
    location: 'Tech Hub',
    description: 'Bridge research models and production systems by architecting low-latency model evaluation pipelines and feature stores.',
    requiredSkills: ['python', 'machine learning', 'data pipelines', 'redis', 'model evaluation'],
    recommendedSkills: ['deep learning', 'kubernetes', 'kafka', 'spark'],
  },
  {
    id: 'role-fullstack-lead',
    title: 'Full-Stack Software Team Lead',
    department: 'Digital Experience Solutions',
    location: 'Regional HQ / Hybrid',
    description: 'Drive end-to-end technical delivery across web client applications and scalable backend APIs while mentoring engineering teams.',
    requiredSkills: ['typescript', 'react', 'leadership', 'api design', 'database'],
    recommendedSkills: ['system design', 'agile', 'cloud', 'ci/cd'],
  },
];

import { talentStorageService } from './storage/talentStorageService';

/**
 * Role Matching Service
 * Matches employee's actual verified skills and evidence against canonical enterprise roles.
 * Returns empty array if profile has insufficient evidence.
 */
export class RoleMatchingService {
  findMatchingOpportunities(
    profile: EmployeeProfile,
    skillsResult: SkillAnalysisResult
  ): InternalRoleOpportunity[] {
    // Return empty if no capabilities discovered yet
    if (!skillsResult.skills || skillsResult.skills.length === 0) {
      return [];
    }

    const discoveredSkillNames = new Set(
      skillsResult.skills.map((s) => s.name.toLowerCase())
    );

    const matches: InternalRoleOpportunity[] = [];
    const canonicalRoles = talentStorageService.getRoles();

    for (const role of canonicalRoles) {
      const matchedCaps = role.requiredSkills.filter((req) =>
        discoveredSkillNames.has(req.toLowerCase()) ||
        Array.from(discoveredSkillNames).some((d) => d.includes(req.toLowerCase()) || req.toLowerCase().includes(d))
      );

      // Check if user specifically requested this role in careerInterests
      const isTargetedByEmployee = profile.careerInterests.desiredRoles.some(
        (dr) => dr.toLowerCase().includes(role.title.toLowerCase()) ||
               role.title.toLowerCase().includes(dr.toLowerCase())
      );

      // Only include if there is genuine evidence or explicit employee interest
      if (matchedCaps.length > 0 || isTargetedByEmployee) {
        const missingReqs = role.requiredSkills.filter(
          (req) => !matchedCaps.includes(req)
        );

        let strength: InternalRoleOpportunity['evidenceStrength'] = 'Emerging evidence';
        if (matchedCaps.length >= 3) {
          strength = 'Strong supporting evidence';
        } else if (matchedCaps.length >= 2) {
          strength = 'Moderate supporting evidence';
        }

        matches.push({
          id: role.id,
          title: role.title,
          department: role.department,
          location: role.location,
          description: role.description,
          evidenceStrength: strength,
          supportingEvidence: matchedCaps.map((c) =>
            c.charAt(0).toUpperCase() + c.slice(1)
          ),
          developmentAreas: missingReqs.slice(0, 3).map((r) =>
            r.charAt(0).toUpperCase() + r.slice(1)
          ),
          matchedCapabilities: matchedCaps,
        });
      }
    }

    return matches;
  }
}

/**
 * Skill Gap Service
 * Determines precise skill gaps between an employee's verified evidence and their target goals.
 */
export class SkillGapService {
  analyzeGaps(
    profile: EmployeeProfile,
    skillsResult: SkillAnalysisResult
  ): SkillGapItem[] {
    if (!profile.careerInterests.skillsToDevelop || profile.careerInterests.skillsToDevelop.length === 0) {
      return [];
    }

    const gaps: SkillGapItem[] = [];
    const skillMap = new Map(
      skillsResult.skills.map((s) => [s.name.toLowerCase(), s])
    );

    for (const desiredSkill of profile.careerInterests.skillsToDevelop) {
      const targetRole = profile.careerInterests.desiredRoles[0] || 'Target Career Role';
      const existing = skillMap.get(desiredSkill.toLowerCase());

      if (!existing) {
        gaps.push({
          skillName: desiredSkill,
          requiredForRole: targetRole,
          currentEvidenceLevel: 'No evidence recorded yet',
          targetEvidenceLevel: 'Outcome-verified or Assessment-verified',
          recommendedAction: `Add active project deliverables or complete syllabus-grounded validation lab for ${desiredSkill}.`,
        });
      } else if (existing.validationStatus === 'not_assessed') {
        gaps.push({
          skillName: existing.name,
          requiredForRole: targetRole,
          currentEvidenceLevel: 'Learning course completed (Not assessed)',
          targetEvidenceLevel: 'Assessment-verified',
          recommendedAction: `Validate conceptual proficiency in AI Validation Lab to elevate ${existing.name} to verified status.`,
        });
      } else if (existing.validationStatus === 'experience_based') {
        gaps.push({
          skillName: existing.name,
          requiredForRole: targetRole,
          currentEvidenceLevel: 'Experience-based',
          targetEvidenceLevel: 'Outcome-verified',
          recommendedAction: `Document measurable deliverables and performance metrics in an active project to achieve outcome-verified level.`,
        });
      }
    }

    return gaps;
  }
}

/**
 * Career Roadmap Service
 * Builds a structured, milestone-driven pathway based on the employee's explicit goals.
 */
export class CareerRoadmapService {
  generateRoadmap(
    profile: EmployeeProfile,
    skillsResult: SkillAnalysisResult
  ): CareerRoadmapItem[] {
    const targetRole = profile.careerInterests.desiredRoles[0] || '';
    if (!targetRole && profile.careerInterests.skillsToDevelop.length === 0) {
      return [];
    }

    const roadmap: CareerRoadmapItem[] = [];
    const skillsToDevelop = profile.careerInterests.skillsToDevelop;

    skillsToDevelop.forEach((skill, index) => {
      const existingSkill = skillsResult.skills.find(
        (s) => s.name.toLowerCase() === skill.toLowerCase()
      );

      let status: CareerRoadmapItem['status'] = 'Planned';
      let action = `Complete training and build applied proof-of-concept for ${skill}`;
      let expectedEvidence = `Recorded project outcome or certification credential`;

      if (existingSkill) {
        if (existingSkill.validationStatus === 'assessment_verified' || existingSkill.validationStatus === 'outcome_verified') {
          status = 'Completed';
          action = `Maintain verified capability through senior peer collaboration`;
          expectedEvidence = `Verified capability on talent profile`;
        } else if (existingSkill.validationStatus === 'not_assessed') {
          status = 'Action Needed';
          action = `Complete voluntary AI Skill Validation Lab interview on ${skill}`;
          expectedEvidence = `Structured interview evidence report`;
        } else {
          status = 'In Progress';
          action = `Deliver measurable production milestone utilizing ${skill}`;
          expectedEvidence = `Deliverable metrics linked to enterprise project`;
        }
      }

      roadmap.push({
        id: `roadmap-${index + 1}`,
        objective: `Demonstrate proficiency in ${skill}`,
        targetRole: targetRole || 'Target Career Transition',
        whyItMatters: `Core prerequisite capability required for progression towards ${targetRole || 'advanced roles'}.`,
        action,
        expectedEvidence,
        status,
        relatedCapability: skill,
      });
    });

    return roadmap;
  }
}

export const roleMatchingService = new RoleMatchingService();
export const skillGapService = new SkillGapService();
export const careerRoadmapService = new CareerRoadmapService();
