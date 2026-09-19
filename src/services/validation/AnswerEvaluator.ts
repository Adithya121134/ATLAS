import {
  AnswerEvaluation,
  CourseKnowledgeGraph,
  InterviewQuestion,
} from '../../types/validation';

export interface AnswerEvaluator {
  evaluateAnswer(
    question: InterviewQuestion,
    answerText: string,
    courseKnowledge: CourseKnowledgeGraph
  ): Promise<AnswerEvaluation>;
}

export class MockAnswerEvaluator implements AnswerEvaluator {
  async evaluateAnswer(
    question: InterviewQuestion,
    answerText: string,
    courseKnowledge: CourseKnowledgeGraph
  ): Promise<AnswerEvaluation> {
    // Slight async delay representing agentic reasoning
    await new Promise((resolve) => setTimeout(resolve, 350));

    const trimmed = answerText.trim();
    const lower = trimmed.toLowerCase();
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

    const demonstrated: string[] = [];
    const partial: string[] = [];
    const unclear: string[] = [];
    const misconceptions: string[] = [];

    // Check for common misconceptions first
    const detectedMisconception = this.checkMisconceptions(question, lower);
    if (detectedMisconception) {
      misconceptions.push(detectedMisconception.summary);
      unclear.push(question.conceptName);
      return {
        questionId: question.id,
        questionNumber: question.questionNumber,
        answerText: trimmed,
        demonstratedConcepts: [],
        partiallyDemonstrated: [],
        unclearConcepts: unclear,
        misconceptions,
        evidenceStrength: 'weak',
        followUpRequired: true,
        reasoning: detectedMisconception.explanation,
        evaluatedAt: new Date().toISOString(),
      };
    }

    // Check if the candidate's answer is extremely short or blank
    if (wordCount < 10) {
      unclear.push(question.conceptName);
      return {
        questionId: question.id,
        questionNumber: question.questionNumber,
        answerText: trimmed,
        demonstratedConcepts: [],
        partiallyDemonstrated: [],
        unclearConcepts: unclear,
        misconceptions: [],
        evidenceStrength: 'weak',
        followUpRequired: true,
        reasoning:
          'Response was excessively brief. The candidate did not articulate the foundational mechanics or trade-offs expected for this course concept.',
        evaluatedAt: new Date().toISOString(),
      };
    }

    // Keyword & element analysis against expected key elements
    const matchedCount = question.expectedKeyElements.filter((element) => {
      const keywords = element
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, ' ')
        .split(' ')
        .filter((w) => w.length > 3);
      return keywords.some((kw) => lower.includes(kw));
    }).length;

    const matchRatio = question.expectedKeyElements.length > 0
      ? matchedCount / question.expectedKeyElements.length
      : 0.5;

    // Evaluate depth & strength
    if (matchRatio >= 0.5 && wordCount >= 25) {
      demonstrated.push(question.conceptName);
      return {
        questionId: question.id,
        questionNumber: question.questionNumber,
        answerText: trimmed,
        demonstratedConcepts: demonstrated,
        partiallyDemonstrated: [],
        unclearConcepts: [],
        misconceptions: [],
        evidenceStrength: 'high',
        followUpRequired: false,
        reasoning: `Strong conceptual demonstration. Candidate clearly articulated the core principles of [${question.conceptName}], citing operational mechanics and valid constraints without introducing out-of-scope concepts.`,
        evaluatedAt: new Date().toISOString(),
      };
    } else if (matchRatio >= 0.2 || wordCount >= 15) {
      partial.push(question.conceptName);
      return {
        questionId: question.id,
        questionNumber: question.questionNumber,
        answerText: trimmed,
        demonstratedConcepts: [],
        partiallyDemonstrated: partial,
        unclearConcepts: [],
        misconceptions: [],
        evidenceStrength: 'moderate',
        followUpRequired: true,
        reasoning: `Partial conceptual demonstration. Candidate demonstrated basic familiarity with [${question.conceptName}], but lacked depth regarding edge cases, structural protections, or runtime mechanics. An adaptive follow-up is recommended.`,
        evaluatedAt: new Date().toISOString(),
      };
    } else {
      unclear.push(question.conceptName);
      return {
        questionId: question.id,
        questionNumber: question.questionNumber,
        answerText: trimmed,
        demonstratedConcepts: [],
        partiallyDemonstrated: [],
        unclearConcepts: unclear,
        misconceptions: [],
        evidenceStrength: 'weak',
        followUpRequired: true,
        reasoning: `Inconclusive evidence. The candidate's response lacked key foundational elements associated with [${question.conceptName}]. Additional clarification is required.`,
        evaluatedAt: new Date().toISOString(),
      };
    }
  }

  private checkMisconceptions(
    question: InterviewQuestion,
    lowerAnswer: string
  ): { summary: string; explanation: string } | null {
    // Encapsulation misconceptions
    if (question.conceptName.toLowerCase().includes('encapsulation')) {
      if (lowerAnswer.includes('same as inheritance') || lowerAnswer.includes('subclass inherits')) {
        return {
          summary: 'Conflating Encapsulation with Inheritance',
          explanation:
            'The answer conflated data encapsulation (access restriction & invariant protection) with class inheritance hierarchies. These are separate OOP pillars.',
        };
      }
      if (lowerAnswer.includes('making the getter final')) {
        return {
          summary: 'Misunderstanding Method Modifiers vs Object Mutability',
          explanation:
            'Declaring a getter method as "final" prevents method overriding in subclasses, but does not prevent external callers from mutating the contents of an object returned by reference.',
        };
      }
    }

    // Virtual Threads misconceptions
    if (question.conceptName.toLowerCase().includes('virtual')) {
      if (
        lowerAnswer.includes('faster on cpu') ||
        lowerAnswer.includes('cpu-intensive computations run') ||
        lowerAnswer.includes('virtual cpu cores')
      ) {
        return {
          summary: 'Misconception: Virtual Threads Accelerate CPU-Bound Tasks',
          explanation:
            'Virtual threads do not accelerate compute-heavy CPU calculations (which still saturate underlying OS CPU cores). Their benefit is strictly high-concurrency throughput for blocking I/O.',
        };
      }
    }

    // Volatile & Memory Model misconceptions
    if (question.conceptName.toLowerCase().includes('volatile')) {
      if (
        lowerAnswer.includes('completely atomic') ||
        lowerAnswer.includes('thread-safe without locks') ||
        lowerAnswer.includes('atomic without lock')
      ) {
        return {
          summary: 'Misconception: volatile Guarantees Compound Atomicity',
          explanation:
            'The volatile modifier only guarantees memory visibility and read/write ordering. It does NOT make composite read-modify-write operations (like counter++) atomic.',
        };
      }
    }

    // Random Forest misconceptions
    if (question.conceptName.toLowerCase().includes('random forest')) {
      if (lowerAnswer.includes('increases model variance') || lowerAnswer.includes('100x more variance')) {
        return {
          summary: 'Misconception: Ensembles Increase Variance',
          explanation:
            'Bagging in Random Forests mathematically reduces ensemble variance by averaging decorrelated estimator outputs, counteracting individual tree overfitting.',
        };
      }
    }

    return null;
  }
}

export const defaultAnswerEvaluator: AnswerEvaluator = new MockAnswerEvaluator();
