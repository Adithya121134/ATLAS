import {
  DecisionAgentInput,
  DecisionAgentOutput,
} from '../../../types/career';
import { AuthoritativeEvidenceIndex } from '../context/evidenceContextBuilder';
import { validateDecisionAgentOutput } from '../schemas/careerSchemas';

export interface DecisionAgentService {
  evaluateRoleDecision(
    input: DecisionAgentInput,
    evidenceIndex: AuthoritativeEvidenceIndex
  ): Promise<{
    success: boolean;
    decision?: DecisionAgentOutput;
    isDegraded?: boolean;
    error?: string;
  }>;
}

export class GeminiDecisionAgent implements DecisionAgentService {
  private getEndpoint() {
    if (typeof window !== 'undefined') return '/api/career/decision';
    return 'http://localhost:3001/api/career/decision';
  }

  async evaluateRoleDecision(
    input: DecisionAgentInput,
    evidenceIndex: AuthoritativeEvidenceIndex
  ): Promise<{
    success: boolean;
    decision?: DecisionAgentOutput;
    isDegraded?: boolean;
    error?: string;
  }> {
    try {
      const response = await fetch(this.getEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input,
          validEvidenceIds: Array.from(evidenceIndex.validIds),
        }),
      });

      if (!response.ok) {
        return {
          success: false,
          isDegraded: true,
          error: `Career intelligence server responded with HTTP ${response.status}`,
        };
      }

      const data = await response.json();

      if (!data.success) {
        return {
          success: false,
          isDegraded: true,
          error: data.error || 'AI Career Intelligence service is currently unavailable.',
        };
      }

      // Strict client-side validation against authoritative canonical evidence index
      const validation = validateDecisionAgentOutput(
        data.decision,
        evidenceIndex.validIds,
        input.roleContext.requiredCapabilities
      );

      if (!validation.isValid) {
        console.warn('Decision Agent output failed canonical schema validation:', validation.errors);

        // Attempt one client-prompted server retry with validation errors
        const retryResponse = await fetch(this.getEndpoint(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            input,
            validEvidenceIds: Array.from(evidenceIndex.validIds),
            validationFeedback: validation.errors,
          }),
        });

        if (retryResponse.ok) {
          const retryData = await retryResponse.json();
          if (retryData.success) {
            const retryValidation = validateDecisionAgentOutput(
              retryData.decision,
              evidenceIndex.validIds,
              input.roleContext.requiredCapabilities
            );
            if (retryValidation.isValid && retryValidation.validatedData) {
              return {
                success: true,
                decision: retryValidation.validatedData,
              };
            }
          }
        }

        return {
          success: false,
          isDegraded: true,
          error: 'Decision Agent response could not be validated against canonical evidence.',
        };
      }

      return {
        success: true,
        decision: validation.validatedData,
      };
    } catch (err: any) {
      return {
        success: false,
        isDegraded: true,
        error: err.message || 'Failed to connect to AI Career Intelligence service.',
      };
    }
  }
}

export const decisionAgent = new GeminiDecisionAgent();
