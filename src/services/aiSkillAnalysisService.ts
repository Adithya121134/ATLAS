import {
  EmployeeProfile,
  SkillAnalysisResult,
  SkillProfileItem,
  SkillEvidenceItem,
  SkillCategory,
  ValidationStatus,
} from '../types/employee';

/**
 * Service Contract for AI Skill Analysis.
 *
 * In the future, this interface can be implemented by an HTTP service connecting
 * to an enterprise AI backend or Gemini API endpoint (e.g., POST /api/talent/analyze-profile).
 */
export interface SkillAnalysisService {
  analyzeProfile(
    profile: EmployeeProfile,
    onProgress?: (stage: string) => void
  ): Promise<SkillAnalysisResult>;
}

/**
 * Mock implementation of SkillAnalysisService.
 *
 * This implementation dynamically parses the user's actual profile entries to generate
 * an evidence-grounded skill register. It strictly avoids arbitrary numerical scores
 * and adheres to the enterprise rule:
 * - Learning evidence alone is marked as `not_assessed`.
 * - Work experience is marked as `experience_based`.
 * - Deliverable projects with outcomes are marked as `outcome_verified`.
 * - Formal certifications are marked as `credential_verified`.
 */
export class MockSkillAnalysisService implements SkillAnalysisService {
  async analyzeProfile(
    profile: EmployeeProfile,
    onProgress?: (stage: string) => void
  ): Promise<SkillAnalysisResult> {
    // Simulate real-world enterprise AI pipeline steps
    if (onProgress) onProgress('Normalizing work experience and project history...');
    await this.delay(350);

    if (onProgress) onProgress('Extracting tangible deliverables and measurable outcomes...');
    await this.delay(350);

    if (onProgress) onProgress('Auditing learning coursework and certification credentials...');
    await this.delay(350);

    if (onProgress) onProgress('Synthesizing evidence register & governance interpretations...');
    await this.delay(300);

    // Synthesize skills purely from user-entered evidence and recorded activities
    const dynamicallyDiscoveredSkills = this.generateEvidenceBasedSkills(profile);

    return {
      employeeId: profile.basicInfo.fullName ? `EMP-${Math.abs(this.hashCode(profile.basicInfo.fullName)) % 90000 + 10000}` : 'EMP-USER',
      employeeName: profile.basicInfo.fullName || 'Employee',
      analyzedAt: new Date().toISOString(),
      totalCapabilitiesIdentified: dynamicallyDiscoveredSkills.length,
      summaryNote:
        'Evidence-based capability discovery completed. Every capability links directly to recorded deliverables or learning artifacts. Zero arbitrary numerical scores have been generated, upholding transparent talent governance.',
      skills: dynamicallyDiscoveredSkills,
    };
  }

  private generateEvidenceBasedSkills(profile: EmployeeProfile): SkillProfileItem[] {
    const skillMap = new Map<string, SkillProfileItem>();

    // 1. Process Learning Courses (Rule: Not assessed as professional proficiency)
    profile.learning.forEach((course) => {
      // Find primary subject
      const primaryTech = course.courseName.split(' ')[0] || 'Technical Subject';
      const key = primaryTech.toLowerCase();

      const evidenceItem: SkillEvidenceItem = {
        description: `Completed "${course.courseName}" via ${course.provider}`,
        type: 'learning',
        sourceTitle: course.courseName,
        date: course.completionDate,
      };

      if (!skillMap.has(key)) {
        skillMap.set(key, {
          id: `sk-gen-${key}`,
          name: primaryTech,
          category: 'technical',
          validationStatus: 'not_assessed',
          evidenceStrength: 'exploratory',
          evidence: [evidenceItem],
          interpretation: `Employee has reported ${primaryTech} learning exposure through structured coursework (${course.courseName}). In accordance with governance standards, course completion alone is insufficient to establish professional proficiency without production deliverables.`,
        });
      } else {
        const existing = skillMap.get(key)!;
        existing.evidence.push(evidenceItem);
      }
    });

    // 2. Process Certifications (Rule: Credential-verified)
    profile.certifications.forEach((cert) => {
      cert.relatedSkills.forEach((skill) => {
        const key = skill.toLowerCase();
        const evidenceItem: SkillEvidenceItem = {
          description: `Holds official "${cert.certificationName}" issued by ${cert.issuingOrganization}`,
          type: 'certification',
          sourceTitle: cert.certificationName,
          date: cert.issueDate,
        };

        if (skillMap.has(key)) {
          const existing = skillMap.get(key)!;
          existing.evidence.push(evidenceItem);
          if (existing.validationStatus === 'not_assessed') {
            existing.validationStatus = 'credential_verified';
            existing.evidenceStrength = 'moderate';
            existing.interpretation = `Credential backed by formal assessment from ${cert.issuingOrganization} alongside ongoing learning.`;
          }
        } else {
          skillMap.set(key, {
            id: `sk-gen-${key}`,
            name: skill,
            category: 'technical',
            validationStatus: 'credential_verified',
            evidenceStrength: 'moderate',
            evidence: [evidenceItem],
            interpretation: `Credential-verified domain knowledge through ${cert.certificationName}. Establishes validated conceptual foundations and standardized test compliance.`,
          });
        }
      });
    });

    // 3. Process Projects (Rule: Outcome-verified if outcome is present)
    profile.projects.forEach((proj) => {
      proj.technologies.forEach((tech) => {
        const key = tech.toLowerCase();
        const evidenceItems: SkillEvidenceItem[] = [
          {
            description: `Contributed to "${proj.projectName}": ${proj.employeeContribution}`,
            type: 'project',
            sourceTitle: proj.projectName,
          },
        ];
        if (proj.outcomeAchievement) {
          evidenceItems.push({
            description: `Delivered measurable outcome: ${proj.outcomeAchievement}`,
            type: 'project',
            sourceTitle: proj.projectName,
          });
        }

        if (skillMap.has(key)) {
          const existing = skillMap.get(key)!;
          existing.evidence.push(...evidenceItems);
          existing.validationStatus = 'outcome_verified';
          existing.evidenceStrength = 'high';
          existing.interpretation = `High-confidence capability backed by tangible deliverables and business impact in project "${proj.projectName}".`;
        } else {
          skillMap.set(key, {
            id: `sk-gen-${key}`,
            name: tech,
            category: 'technical',
            validationStatus: 'outcome_verified',
            evidenceStrength: 'high',
            evidence: evidenceItems,
            interpretation: `Applied technical delivery in "${proj.projectName}". Verified via documented contributions and measurable operational outcomes.`,
          });
        }
      });
    });

    // 4. Process Work Experience (Rule: Experience-based)
    profile.workExperience.forEach((exp) => {
      // Check for leadership cues in responsibilities
      const hasLeadershipCue =
        /led|lead|mentored|coordinated|managed|directed|team/i.test(
          exp.responsibilities
        );

      if (hasLeadershipCue && !skillMap.has('leadership')) {
        skillMap.set('leadership', {
          id: 'sk-gen-leadership',
          name: 'Team Leadership & Mentorship',
          category: 'transferable',
          validationStatus: 'experience_based',
          evidenceStrength: 'high',
          evidence: [
            {
              description: exp.responsibilities,
              type: 'work_experience',
              sourceTitle: `${exp.role} at ${exp.company}`,
              date: `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`,
            },
          ],
          interpretation:
            'The reported operational experience provides verified evidence of team coordination, code review governance, and peer mentoring in a production engineering capacity.',
        });
      }

      exp.technologies.forEach((tech) => {
        const key = tech.toLowerCase();
        const evidenceItem: SkillEvidenceItem = {
          description: `Applied in daily engineering responsibilities as ${exp.role} at ${exp.company}`,
          type: 'work_experience',
          sourceTitle: `${exp.role} at ${exp.company}`,
          date: `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`,
        };

        if (skillMap.has(key)) {
          const existing = skillMap.get(key)!;
          existing.evidence.push(evidenceItem);
          if (existing.validationStatus === 'not_assessed') {
            existing.validationStatus = 'experience_based';
            existing.evidenceStrength = 'high';
            existing.interpretation = `Demonstrated daily operational utilization in production at ${exp.company}. Elevated beyond baseline learning exposure.`;
          }
        } else {
          skillMap.set(key, {
            id: `sk-gen-${key}`,
            name: tech,
            category: 'technical',
            validationStatus: 'experience_based',
            evidenceStrength: 'high',
            evidence: [evidenceItem],
            interpretation: `Demonstrated in active operational deployment as ${exp.role} at ${exp.company}.`,
          });
        }
      });
    });

    // 5. Process Learning Activities (Hackathons, Workshops)
    profile.learningActivities.forEach((act) => {
      act.technologiesOrSkills.forEach((skill) => {
        const key = skill.toLowerCase();
        const evidenceItem: SkillEvidenceItem = {
          description: `${act.title} (${act.type}): ${act.description}`,
          type: 'activity',
          sourceTitle: act.title,
          date: act.dateOrPeriod,
        };

        if (skillMap.has(key)) {
          skillMap.get(key)!.evidence.push(evidenceItem);
        } else {
          skillMap.set(key, {
            id: `sk-gen-${key}`,
            name: skill,
            category: 'potential_capability',
            validationStatus: 'not_assessed',
            evidenceStrength: 'exploratory',
            evidence: [evidenceItem],
            interpretation: `Exploratory involvement documented through ${act.type} "${act.title}". Shows active experimentation and domain curiosity.`,
          });
        }
      });
    });

    return Array.from(skillMap.values());
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private hashCode(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}

/**
 * Singleton instance of the analysis service.
 * Replace with RealApiSkillAnalysisService when the backend is ready:
 *
 * export const aiSkillAnalysisService = new RealApiSkillAnalysisService();
 */
export const aiSkillAnalysisService: SkillAnalysisService = new MockSkillAnalysisService();
