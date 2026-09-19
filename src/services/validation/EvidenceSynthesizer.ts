import {
  InterviewSession,
  SkillValidationReport,
  EvidenceTimelineEntry,
  ConceptEvidenceStatus,
} from '../../types/validation';
import { SkillAnalysisResult, SkillProfileItem, SkillEvidenceItem } from '../../types/employee';

export interface EvidenceSynthesizer {
  synthesizeReport(session: InterviewSession): SkillValidationReport;
  generateSkillProfileUpdate(
    report: SkillValidationReport,
    existingSkillsResult: SkillAnalysisResult
  ): { updatedResult: SkillAnalysisResult; targetSkillName: string };
  generateTimelineEntries(
    session: InterviewSession,
    report: SkillValidationReport
  ): EvidenceTimelineEntry[];
}

export class MockEvidenceSynthesizer implements EvidenceSynthesizer {
  synthesizeReport(session: InterviewSession): SkillValidationReport {
    const demonstrated = Array.from(new Set(session.demonstratedConcepts));
    const partial = Array.from(new Set(session.partialConcepts)).filter(
      (c) => !demonstrated.includes(c)
    );

    const allAllowedConcepts = session.courseKnowledge.allowedConcepts;
    const assessedSet = new Set([...demonstrated, ...partial]);
    const unassessed = allAllowedConcepts.filter((c) => !assessedSet.has(c));

    // Construct topic breakdown
    const topicsAssessed = session.courseKnowledge.topics.map((topic) => {
      const topicConcepts = topic.concepts.map((concept) => {
        let status: ConceptEvidenceStatus = 'not_assessed';
        if (demonstrated.includes(concept.name)) {
          status = 'demonstrated';
        } else if (partial.includes(concept.name)) {
          status = 'partially_demonstrated';
        }
        return { name: concept.name, status };
      });

      const hasDemonstrated = topicConcepts.some((c) => c.status === 'demonstrated');
      const hasPartial = topicConcepts.some((c) => c.status === 'partially_demonstrated');

      let topicStatus: 'demonstrated' | 'partial' | 'not_assessed' = 'not_assessed';
      if (hasDemonstrated) topicStatus = 'demonstrated';
      else if (hasPartial) topicStatus = 'partial';

      return {
        topicName: topic.name,
        status: topicStatus,
        concepts: topicConcepts,
      };
    });

    // Synthesize recommended next evidence (no fake numbers)
    const recommendedNextEvidence: string[] = [];
    if (partial.length > 0) {
      recommendedNextEvidence.push(
        `Review hands-on documentation or practical exercises covering partially evidenced concepts: ${partial.join(', ')}.`
      );
    }
    if (session.misconceptions.length > 0) {
      recommendedNextEvidence.push(
        `Clarify specific architectural boundaries to resolve detected misconceptions: ${session.misconceptions.join('; ')}.`
      );
    }
    recommendedNextEvidence.push(
      'Apply these verified concepts in a production deliverable or code contribution to upgrade validation status to "Outcome-verified".'
    );
    recommendedNextEvidence.push(
      'Optional: Retake an adaptive validation session anytime to expand evidence coverage over remaining syllabus topics.'
    );

    // Identify linked skill name
    let skillNameLinked = 'Java';
    if (session.courseName.toLowerCase().includes('machine learning')) {
      skillNameLinked = 'Machine Learning';
    }

    const evidenceSummary = `Candidate voluntarily completed an adaptive course-grounded validation interview spanning ${session.questionsAsked.length} questions. Validated demonstrable conceptual understanding across ${demonstrated.length} syllabus concepts in [${session.courseName}]. In accordance with enterprise governance, this establishes verified academic comprehension while distinguishing it from hands-on production deliverables.`;

    return {
      sessionId: session.sessionId,
      courseId: session.courseId,
      courseName: session.courseName,
      provider: session.provider,
      completedAt: new Date().toISOString(),
      topicsAssessed,
      demonstratedConcepts: demonstrated,
      partialConcepts: partial,
      unassessedConcepts: unassessed,
      misconceptionsDetected: session.misconceptions,
      recommendedNextEvidence,
      evidenceSummary,
      skillProfileUpdated: true,
      skillIdLinked: skillNameLinked === 'Java' ? 'sk-1' : 'sk-ml',
      skillNameLinked,
    };
  }

  generateSkillProfileUpdate(
    report: SkillValidationReport,
    existingSkillsResult: SkillAnalysisResult
  ): { updatedResult: SkillAnalysisResult; targetSkillName: string } {
    const targetSkillName = report.skillNameLinked;
    const nowIso = new Date().toISOString().slice(0, 10);

    const newEvidenceItem: SkillEvidenceItem = {
      description: `Course-Grounded AI Skill Validation completed (${report.demonstratedConcepts.length} concepts verified: ${report.demonstratedConcepts.join(', ')})`,
      type: 'assessment',
      sourceTitle: `AI Skill Validation Lab: ${report.courseName}`,
      date: nowIso,
    };

    // Find if skill already exists in profile
    const existingIndex = existingSkillsResult.skills.findIndex(
      (s) => s.name.toLowerCase() === targetSkillName.toLowerCase()
    );

    let updatedSkills: SkillProfileItem[] = [...existingSkillsResult.skills];

    if (existingIndex >= 0) {
      const existing = updatedSkills[existingIndex];
      // Append evidence item without overwriting previous learning records
      const existingEvidence = existing.evidence.filter(
        (e) => !(e.sourceTitle && e.sourceTitle.includes('AI Skill Validation Lab'))
      );

      const updatedEvidence = [...existingEvidence, newEvidenceItem];

      // Update validation status to 'assessment_verified' unless already experience or outcome verified
      let newStatus = existing.validationStatus;
      if (existing.validationStatus === 'not_assessed') {
        newStatus = 'assessment_verified';
      }

      const updatedItem: SkillProfileItem = {
        ...existing,
        evidence: updatedEvidence,
        validationStatus: newStatus,
        evidenceStrength: report.demonstratedConcepts.length >= 3 ? 'high' : 'moderate',
        interpretation: `Employee voluntarily completed course-grounded AI adaptive validation for [${report.courseName}]. Verified solid conceptual grasp across ${report.demonstratedConcepts.length} core concepts (${report.demonstratedConcepts.join(', ')}). In accordance with talent discovery governance, this assessment bridges learning exposure with verified comprehension prior to production deliverable attribution.`,
      };

      updatedSkills[existingIndex] = updatedItem;
    } else {
      // Create new capability item in the profile
      const newItem: SkillProfileItem = {
        id: `sk-${Date.now()}`,
        name: targetSkillName,
        category: 'technical',
        validationStatus: 'assessment_verified',
        evidenceStrength: 'moderate',
        evidence: [newEvidenceItem],
        interpretation: `Employee completed course-grounded AI adaptive validation for [${report.courseName}], verifying theoretical and architectural principles across declared topics.`,
      };
      updatedSkills.push(newItem);
    }

    return {
      targetSkillName,
      updatedResult: {
        ...existingSkillsResult,
        skills: updatedSkills,
        analyzedAt: new Date().toISOString(),
        summaryNote: `${existingSkillsResult.summaryNote} [Updated with verified assessment evidence from AI Skill Validation Lab].`,
      },
    };
  }

  generateTimelineEntries(
    session: InterviewSession,
    report: SkillValidationReport
  ): EvidenceTimelineEntry[] {
    const skillName = report.skillNameLinked;
    const entries: EvidenceTimelineEntry[] = [];

    // Course completion entry
    entries.push({
      id: `timeline-learn-${session.courseId}`,
      skillName,
      date: '2023-11-15',
      title: `Completed Coursework: ${session.courseName}`,
      type: 'learning',
      source: session.provider,
      summary: `Completed syllabus coursework covering ${session.courseKnowledge.allowedTopics.join(', ')}. Initial status recorded as "Not assessed" per evidence governance.`,
      validationImpact: 'Established learning exposure',
    });

    // Validation entry
    entries.push({
      id: `timeline-val-${session.sessionId}`,
      skillName,
      date: new Date().toISOString().slice(0, 10),
      title: `AI Skill Validation Lab: Verified Understanding`,
      type: 'assessment',
      source: `Adaptive Mock Interview (${session.config.mode} mode, ${session.questionsAsked.length} questions)`,
      summary: `Demonstrated comprehension of ${report.demonstratedConcepts.join(', ')}. Verified conceptual mechanics without arbitrary numerical scoring.`,
      validationImpact: 'Upgraded to "Assessment-verified"',
      sessionId: session.sessionId,
    });

    return entries;
  }
}

export const defaultEvidenceSynthesizer: EvidenceSynthesizer = new MockEvidenceSynthesizer();
