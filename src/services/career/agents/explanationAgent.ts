import {
  ExplanationAgentInput,
  ExplanationAgentOutput,
} from '../../../types/career';
import { AuthoritativeEvidenceIndex } from '../context/evidenceContextBuilder';
import {
  validateExplanationAgentOutput,
  generateSafeDeterministicExplanation,
} from '../schemas/careerSchemas';

export interface ExplanationAgentService {
  generateExplanation(
    input: ExplanationAgentInput,
    evidenceIndex: AuthoritativeEvidenceIndex
  ): Promise<{
    success: boolean;
    explanation?: ExplanationAgentOutput;
    isDegraded?: boolean;
    isFallback?: boolean;
    error?: string;
  }>;
}

export class GeminiExplanationAgent implements ExplanationAgentService {
  private getEndpoint() {
    if (typeof window !== 'undefined') return '/api/career/explain';
    return 'http://localhost:3001/api/career/explain';
  }

  async generateExplanation(
    input: ExplanationAgentInput,
    evidenceIndex: AuthoritativeEvidenceIndex
  ): Promise<{
    success: boolean;
    explanation?: ExplanationAgentOutput;
    isDegraded?: boolean;
    isFallback?: boolean;
    error?: string;
  }> {
    try {
      const response = await fetch(this.getEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          decision: input.decision,
          canonicalEvidenceIndex: input.canonicalEvidenceIndex,
          roleSummary: input.roleSummary,
          validEvidenceIds: Array.from(evidenceIndex.validIds),
        }),
      });

      if (!response.ok) {
        console.warn(
          `Explanation Agent endpoint returned ${response.status}. Falling back to safe deterministic explanation.`
        );
        const fallback = generateSafeDeterministicExplanation(
          input.decision,
          input.canonicalEvidenceIndex,
          input.roleSummary
        );
        return {
          success: true,
          explanation: fallback,
          isFallback: true,
        };
      }

      const data = await response.json();

      if (!data.success || !data.explanation) {
        console.warn(
          'Explanation Agent returned unready response. Falling back to deterministic explanation.'
        );
        const fallback = generateSafeDeterministicExplanation(
          input.decision,
          input.canonicalEvidenceIndex,
          input.roleSummary
        );
        return {
          success: true,
          explanation: fallback,
          isFallback: true,
        };
      }

      // Validate output against canonical evidence and decision consistency
      const validation = validateExplanationAgentOutput(
        data.explanation,
        evidenceIndex.validIds,
        input.decision
      );

      if (!validation.isValid) {
        console.warn('Explanation Agent output failed validation:', validation.errors);

        // One-shot retry with validation feedback
        const retryResponse = await fetch(this.getEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            decision: input.decision,
            canonicalEvidenceIndex: input.canonicalEvidenceIndex,
            roleSummary: input.roleSummary,
            validEvidenceIds: Array.from(evidenceIndex.validIds),
            validationFeedback: validation.errors,
          }),
        });

        if (retryResponse.ok) {
          const retryData = await retryResponse.json();
          if (retryData.success && retryData.explanation) {
            const retryValidation = validateExplanationAgentOutput(
              retryData.explanation,
              evidenceIndex.validIds,
              input.decision
            );
            if (retryValidation.isValid && retryValidation.validatedData) {
              return {
                success: true,
                explanation: retryValidation.validatedData,
              };
            }
          }
        }

        // Safe deterministic fallback when retry fails
        const fallback = generateSafeDeterministicExplanation(
          input.decision,
          input.canonicalEvidenceIndex,
          input.roleSummary
        );
        return {
          success: true,
          explanation: fallback,
          isFallback: true,
        };
      }

      return {
        success: true,
        explanation: validation.validatedData,
      };
    } catch (err: any) {
      console.warn(
        'Error during Explanation Agent call. Using safe deterministic explanation fallback.',
        err
      );
      const fallback = generateSafeDeterministicExplanation(
        input.decision,
        input.canonicalEvidenceIndex,
        input.roleSummary
      );
      return {
        success: true,
        explanation: fallback,
        isFallback: true,
      };
    }
  }
}

export const explanationAgent = new GeminiExplanationAgent();
