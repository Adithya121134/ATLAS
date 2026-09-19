import {
  CourseKnowledgeGraph,
  InterviewConfig,
  InterviewPlan,
  AnswerEvaluation,
  InterviewSession,
} from '../../types/validation';

export interface PlanAdaptationResult {
  nextAction: 'ask_new_concept' | 'ask_follow_up' | 'simplify' | 'diagnostic' | 'finish';
  targetTopic: string;
  targetConcept: string;
  reason: string;
}

export interface InterviewPlanner {
  createPlan(courseKnowledge: CourseKnowledgeGraph, config: InterviewConfig): Promise<InterviewPlan>;
  adaptPlan(
    currentPlan: InterviewPlan,
    latestEvaluation: AnswerEvaluation | null,
    session: InterviewSession
  ): Promise<PlanAdaptationResult>;
}

export class MockInterviewPlanner implements InterviewPlanner {
  async createPlan(
    courseKnowledge: CourseKnowledgeGraph,
    config: InterviewConfig
  ): Promise<InterviewPlan> {
    await new Promise((resolve) => setTimeout(resolve, 200));

    let questionCount = 5;
    if (config.length === 'quick') questionCount = 3;
    if (config.length === 'deep') questionCount = 8;

    const initialDifficulty = config.preferredDifficulty === 'challenging'
      ? 'intermediate'
      : 'foundation';

    const targetTopics = courseKnowledge.topics.map((t) => t.name);
    const conceptsNeedingEvidence = courseKnowledge.allowedConcepts;

    return {
      id: `plan-${Date.now()}`,
      courseId: courseKnowledge.courseId,
      targetTopics,
      totalPlannedQuestions: questionCount,
      initialDifficulty,
      strategy:
        config.mode === 'adaptive'
          ? 'Adaptive evidence-gathering: Begin with fundamental concepts, dynamically branch into deeper scenarios on demonstrated mastery, and generate targeted follow-ups on partial evidence.'
          : 'Standard structured walk: Systematically probe core syllabus concepts sequentially across all declared topics.',
      conceptsNeedingEvidence,
    };
  }

  async adaptPlan(
    currentPlan: InterviewPlan,
    latestEvaluation: AnswerEvaluation | null,
    session: InterviewSession
  ): Promise<PlanAdaptationResult> {
    await new Promise((resolve) => setTimeout(resolve, 150));

    // If no evaluation yet, begin with the first topic and first concept
    if (!latestEvaluation) {
      const firstTopic = session.courseKnowledge.topics[0];
      const firstConcept = firstTopic?.concepts[0]?.name || 'Core Fundamentals';
      return {
        nextAction: 'ask_new_concept',
        targetTopic: firstTopic ? firstTopic.name : session.courseKnowledge.allowedTopics[0],
        targetConcept: firstConcept,
        reason: 'Initial question: Establishing baseline conceptual understanding of the course syllabus.',
      };
    }

    // Check if session question limit reached or all concepts evaluated
    const questionsAnswered = session.evaluations.length;
    const maxQuestions = currentPlan.totalPlannedQuestions;

    // Check if there are misconceptions detected
    if (latestEvaluation.misconceptions && latestEvaluation.misconceptions.length > 0) {
      return {
        nextAction: 'diagnostic',
        targetTopic: session.currentTopic,
        targetConcept: session.currentConcept,
        reason: `Misconception observed regarding [${latestEvaluation.misconceptions[0]}]. Planning a targeted diagnostic probe to clarify understanding.`,
      };
    }

    // Check if follow-up is required due to partial demonstration
    if (
      session.config.mode === 'adaptive' &&
      latestEvaluation.followUpRequired &&
      latestEvaluation.partiallyDemonstrated.length > 0
    ) {
      const partialConcept = latestEvaluation.partiallyDemonstrated[0];
      return {
        nextAction: 'ask_follow_up',
        targetTopic: session.currentTopic,
        targetConcept: partialConcept,
        reason: `Candidate provided a foundational definition for [${partialConcept}] but did not articulate operational trade-offs or implementation mechanisms. Formulating an adaptive follow-up question.`,
      };
    }

    // Check if answer was unclear or weak
    if (
      session.config.mode === 'adaptive' &&
      latestEvaluation.evidenceStrength === 'weak' &&
      latestEvaluation.unclearConcepts.length > 0
    ) {
      return {
        nextAction: 'simplify',
        targetTopic: session.currentTopic,
        targetConcept: session.currentConcept,
        reason: `Previous response was high-level or ambiguous. Reframing the inquiry with a concrete scenario within course boundaries.`,
      };
    }

    // Check if we reached planned maximum
    if (questionsAnswered >= maxQuestions) {
      return {
        nextAction: 'finish',
        targetTopic: session.currentTopic,
        targetConcept: session.currentConcept,
        reason: `Target question limit of ${maxQuestions} reached. Sufficient evidence gathered across syllabus modules to synthesize validation report.`,
      };
    }

    // Strong answer or standard progression -> Find next unassessed concept
    const evaluatedConcepts = new Set(Object.keys(session.evidenceCollected));
    let nextTopic = session.courseKnowledge.topics.find((t) =>
      t.concepts.some((c) => !evaluatedConcepts.has(c.name))
    );

    if (!nextTopic) {
      // If all concepts touched at least once, conclude or revisit partial
      const partialConcept = Object.entries(session.evidenceCollected).find(
        ([, status]) => status === 'partially_demonstrated'
      );
      if (partialConcept && questionsAnswered < maxQuestions) {
        return {
          nextAction: 'ask_follow_up',
          targetTopic: session.currentTopic,
          targetConcept: partialConcept[0],
          reason: `Revisiting partially demonstrated concept [${partialConcept[0]}] for depth verification before completing interview.`,
        };
      }

      return {
        nextAction: 'finish',
        targetTopic: session.currentTopic,
        targetConcept: session.currentConcept,
        reason: 'All core interviewable syllabus concepts have been assessed with clear evidence.',
      };
    }

    const nextConcept = nextTopic.concepts.find((c) => !evaluatedConcepts.has(c.name));

    return {
      nextAction: 'ask_new_concept',
      targetTopic: nextTopic.name,
      targetConcept: nextConcept?.name || nextTopic.name,
      reason: `Demonstrated solid understanding of previous concept. Progressing to new syllabus module: [${nextTopic.name}].`,
    };
  }
}

export const defaultInterviewPlanner: InterviewPlanner = new MockInterviewPlanner();
