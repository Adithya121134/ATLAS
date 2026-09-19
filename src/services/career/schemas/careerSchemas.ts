import {
  DecisionAgentOutput,
  ExplanationAgentOutput,
  OverallReadinessTier,
} from '../../../types/career';
import { ValidationStatus, EvidenceType } from '../../../types/employee';

// ============================================================
// STRICT RUNTIME SCHEMA VALIDATOR & HALLUCINATION GUARDS
// ============================================================

const VALID_VALIDATION_STATUSES = new Set<ValidationStatus>([
  'not_assessed',
  'experience_based',
  'outcome_verified',
  'credential_verified',
  'assessment_verified',
]);

const VALID_EVIDENCE_TYPES = new Set<EvidenceType>([
  'learning',
  'work_experience',
  'project',
  'certification',
  'activity',
  'assessment',
]);

const VALID_READINESS_TIERS = new Set<OverallReadinessTier>([
  'strongly_aligned',
  'aligned_with_development_areas',
  'transferable_with_evidence_gaps',
  'exploratory_trajectory',
]);

const PROHIBITED_NUMERICAL_KEYS = [
  'matchPercentage',
  'readinessPercentage',
  'confidencePercentage',
  'matchScore',
  'readinessScore',
  'score',
  'percentage',
  'proficiencyScore',
  'strengthScore',
  'numericalScore',
];

const CHAIN_OF_THOUGHT_PROHIBITIONS = [
  'chain of thought',
  'internally reasoned',
  'my internal reasoning',
  'step 1 of reasoning',
  'as an ai model, i reasoned',
  'internal thinking:',
];

export interface ValidationResult<T> {
  isValid: boolean;
  errors: string[];
  validatedData?: T;
}

/**
 * Validates raw JSON output from the Decision Agent against the strict schema.
 * Rejects hallucinations, unknown evidence IDs, unsupported validation states, and prohibited score percentages.
 */
export function validateDecisionAgentOutput(
  raw: any,
  canonicalEvidenceIds: Set<string>,
  validRoleCapabilities?: string[]
): ValidationResult<DecisionAgentOutput> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return { isValid: false, errors: ['Decision Agent output must be a non-null JSON object.'] };
  }

  // 1. Prohibited Numerical Score Checks
  for (const key of PROHIBITED_NUMERICAL_KEYS) {
    if (key in raw || (raw.decision && key in raw.decision)) {
      errors.push(`Prohibited numerical metric field "${key}" detected in Decision Agent output.`);
    }
  }

  // 2. Validate decision block
  if (!raw.decision || typeof raw.decision !== 'object') {
    errors.push('Missing top-level "decision" object.');
  } else {
    if (!raw.decision.roleId) errors.push('Missing "decision.roleId".');
    if (!raw.decision.roleTitle) errors.push('Missing "decision.roleTitle".');
    if (typeof raw.decision.isRoleRelevant !== 'boolean') {
      errors.push('Missing or non-boolean "decision.isRoleRelevant".');
    }
    if (!VALID_READINESS_TIERS.has(raw.decision.readinessTier)) {
      errors.push(
        `Invalid "decision.readinessTier": "${raw.decision.readinessTier}". Expected one of: ${Array.from(
          VALID_READINESS_TIERS
        ).join(', ')}`
      );
    }
    if (!raw.decision.coreAlignmentSummary) {
      errors.push('Missing "decision.coreAlignmentSummary".');
    }
  }

  // 3. Validate capabilityAlignments
  if (!Array.isArray(raw.capabilityAlignments)) {
    errors.push('Missing or invalid "capabilityAlignments" array.');
  } else {
    raw.capabilityAlignments.forEach((item: any, idx: number) => {
      if (!item.capabilityName) {
        errors.push(`capabilityAlignments[${idx}]: missing "capabilityName".`);
      }
      if (!VALID_VALIDATION_STATUSES.has(item.validationStatus)) {
        errors.push(
          `capabilityAlignments[${idx}]: invalid "validationStatus" "${item.validationStatus}".`
        );
      }
      if (!Array.isArray(item.evidenceIds)) {
        errors.push(`capabilityAlignments[${idx}]: "evidenceIds" must be an array.`);
      } else {
        // Check for hallucinated evidence IDs
        for (const evId of item.evidenceIds) {
          if (!canonicalEvidenceIds.has(evId)) {
            errors.push(
              `capabilityAlignments[${idx}]: Hallucinated evidenceId "${evId}" not found in canonical profile.`
            );
          }
        }
      }
    });
  }

  // 4. Validate evidenceGaps
  if (!Array.isArray(raw.evidenceGaps)) {
    errors.push('Missing or invalid "evidenceGaps" array.');
  } else {
    raw.evidenceGaps.forEach((gap: any, idx: number) => {
      if (!gap.capabilityName) errors.push(`evidenceGaps[${idx}]: missing "capabilityName".`);
      if (!VALID_EVIDENCE_TYPES.has(gap.missingEvidenceType)) {
        errors.push(`evidenceGaps[${idx}]: invalid "missingEvidenceType" "${gap.missingEvidenceType}".`);
      }
    });
  }

  // 5. Validate transferableCapabilities (Must be explicitly marked as inferred)
  if (!Array.isArray(raw.transferableCapabilities)) {
    errors.push('Missing or invalid "transferableCapabilities" array.');
  } else {
    raw.transferableCapabilities.forEach((trans: any, idx: number) => {
      if (!trans.targetCapability) {
        errors.push(`transferableCapabilities[${idx}]: missing "targetCapability".`);
      }
      if (!trans.sourceCapability) {
        errors.push(`transferableCapabilities[${idx}]: missing "sourceCapability".`);
      }
      if (trans.nature !== 'inferred_transferable') {
        errors.push(
          `transferableCapabilities[${idx}]: "nature" must be explicitly set to "inferred_transferable".`
        );
      }
      if (Array.isArray(trans.sourceEvidenceIds)) {
        for (const evId of trans.sourceEvidenceIds) {
          if (!canonicalEvidenceIds.has(evId)) {
            errors.push(
              `transferableCapabilities[${idx}]: Hallucinated sourceEvidenceId "${evId}" not found in canonical profile.`
            );
          }
        }
      }
    });
  }

  // 6. Validate developmentAreas & recommendedActions
  if (!Array.isArray(raw.recommendedActions)) {
    errors.push('Missing or invalid "recommendedActions" array.');
  } else {
    raw.recommendedActions.forEach((act: any, idx: number) => {
      if (!act.actionTitle) errors.push(`recommendedActions[${idx}]: missing "actionTitle".`);
      if (!act.targetCapability) errors.push(`recommendedActions[${idx}]: missing "targetCapability".`);
      if (!VALID_EVIDENCE_TYPES.has(act.expectedEvidenceType)) {
        errors.push(`recommendedActions[${idx}]: invalid "expectedEvidenceType" "${act.expectedEvidenceType}".`);
      }
    });
  }

  // 7. Validate nextBestAction
  if (!raw.nextBestAction || typeof raw.nextBestAction !== 'object') {
    errors.push('Missing top-level "nextBestAction" object.');
  } else {
    if (!raw.nextBestAction.actionTitle) errors.push('Missing "nextBestAction.actionTitle".');
    if (!raw.nextBestAction.targetCapability) errors.push('Missing "nextBestAction.targetCapability".');
    if (!VALID_EVIDENCE_TYPES.has(raw.nextBestAction.expectedEvidenceType)) {
      errors.push(
        `Invalid "nextBestAction.expectedEvidenceType" "${raw.nextBestAction.expectedEvidenceType}".`
      );
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    validatedData: errors.length === 0 ? (raw as DecisionAgentOutput) : undefined,
  };
}

/**
 * Validates raw JSON output from the Explanation Agent against the explanation contract.
 * Rejects chain-of-thought leaks, hallucinated evidence references, numerical metrics,
 * and contradictions against the authoritative DecisionAgentOutput.
 */
export function validateExplanationAgentOutput(
  raw: any,
  canonicalEvidenceIds: Set<string>,
  decision?: DecisionAgentOutput
): ValidationResult<ExplanationAgentOutput> {
  const errors: string[] = [];

  if (!raw || typeof raw !== 'object') {
    return { isValid: false, errors: ['Explanation Agent output must be a non-null JSON object.'] };
  }

  // 1. Prohibited Numerical Score Checks
  for (const key of PROHIBITED_NUMERICAL_KEYS) {
    if (key in raw) {
      errors.push(`Prohibited numerical metric field "${key}" detected in Explanation Agent output.`);
    }
  }

  // 2. Check for Chain of Thought leaks in string values
  const stringifyAll = JSON.stringify(raw).toLowerCase();
  for (const phrase of CHAIN_OF_THOUGHT_PROHIBITIONS) {
    if (stringifyAll.includes(phrase)) {
      errors.push(`Chain-of-thought leak detected containing prohibited phrase: "${phrase}".`);
    }
  }

  // 3. Validate whyRoleAppears
  if (!raw.whyRoleAppears || !raw.whyRoleAppears.summaryText) {
    errors.push('Missing "whyRoleAppears.summaryText".');
  } else {
    if (Array.isArray(raw.whyRoleAppears.referencedEvidenceIds)) {
      for (const evId of raw.whyRoleAppears.referencedEvidenceIds) {
        if (!canonicalEvidenceIds.has(evId)) {
          errors.push(`whyRoleAppears: referenced non-existent evidenceId "${evId}".`);
        }
      }
    }
  }

  // 4. Validate capabilityExplanations
  if (!Array.isArray(raw.capabilityExplanations)) {
    errors.push('Missing or invalid "capabilityExplanations" array.');
  } else {
    raw.capabilityExplanations.forEach((item: any, idx: number) => {
      if (!item.capabilityName) {
        errors.push(`capabilityExplanations[${idx}]: missing "capabilityName".`);
      }
      if (!item.explanationText) {
        errors.push(`capabilityExplanations[${idx}]: missing "explanationText".`);
      }
      if (item.nature !== 'direct_evidence' && item.nature !== 'inferred_transferable') {
        errors.push(
          `capabilityExplanations[${idx}]: "nature" must be either "direct_evidence" or "inferred_transferable".`
        );
      }
      if (Array.isArray(item.referencedEvidenceIds)) {
        for (const evId of item.referencedEvidenceIds) {
          if (!canonicalEvidenceIds.has(evId)) {
            errors.push(
              `capabilityExplanations[${idx}]: referenced non-existent evidenceId "${evId}".`
            );
          }
        }
      }

      // Contradiction Check against Decision Agent
      if (decision) {
        // If decision marked this as a gap with no evidence, explanation cannot claim direct_evidence
        const isGap = decision.evidenceGaps.some(
          (g) => g.capabilityName.toLowerCase() === (item.capabilityName || '').toLowerCase()
        );
        if (isGap && item.nature === 'direct_evidence' && item.referencedEvidenceIds?.length > 0) {
          errors.push(
            `Contradiction: capabilityExplanations[${idx}] claims direct evidence for "${item.capabilityName}" which Decision Agent marked as an evidence gap.`
          );
        }

        // If decision marked this as inferred transferable, explanation cannot claim direct_evidence
        const isTransferable = decision.transferableCapabilities.some(
          (t) => t.targetCapability.toLowerCase() === (item.capabilityName || '').toLowerCase()
        );
        if (isTransferable && item.nature === 'direct_evidence') {
          errors.push(
            `Contradiction: capabilityExplanations[${idx}] claims direct evidence for transferable capability "${item.capabilityName}".`
          );
        }
      }
    });
  }

  // 5. Validate gapExplanations
  if (!Array.isArray(raw.gapExplanations)) {
    errors.push('Missing or invalid "gapExplanations" array.');
  } else {
    raw.gapExplanations.forEach((gap: any, idx: number) => {
      if (!gap.capabilityName) errors.push(`gapExplanations[${idx}]: missing "capabilityName".`);
      if (!gap.explanationText) errors.push(`gapExplanations[${idx}]: missing "explanationText".`);
    });
  }

  // 6. Validate transferableExplanations
  if (Array.isArray(raw.transferableExplanations)) {
    raw.transferableExplanations.forEach((trans: any, idx: number) => {
      if (!trans.targetCapability) errors.push(`transferableExplanations[${idx}]: missing "targetCapability".`);
      if (!trans.sourceCapability) errors.push(`transferableExplanations[${idx}]: missing "sourceCapability".`);
      if (trans.nature !== 'inferred_transferable') {
        errors.push(`transferableExplanations[${idx}]: "nature" must be "inferred_transferable".`);
      }
      if (Array.isArray(trans.referencedEvidenceIds)) {
        for (const evId of trans.referencedEvidenceIds) {
          if (!canonicalEvidenceIds.has(evId)) {
            errors.push(
              `transferableExplanations[${idx}]: referenced non-existent evidenceId "${evId}".`
            );
          }
        }
      }
    });
  }

  // 7. Validate nextActionExplanation
  if (!raw.nextActionExplanation || !raw.nextActionExplanation.actionTitle) {
    errors.push('Missing "nextActionExplanation.actionTitle".');
  }
  if (!raw.nextActionExplanation?.explanationText) {
    errors.push('Missing "nextActionExplanation.explanationText".');
  }

  return {
    isValid: errors.length === 0,
    errors,
    validatedData: errors.length === 0 ? (raw as ExplanationAgentOutput) : undefined,
  };
}

/**
 * Generates a safe, deterministic, 100% faithful presentation of the validated Decision Agent result
 * if the LLM Explanation Agent encounters a failure or validation error.
 */
export function generateSafeDeterministicExplanation(
  decision: DecisionAgentOutput,
  canonicalEvidenceIndex: Record<string, { title: string; type: EvidenceType; summary: string }>,
  roleSummary: { title: string; department: string; requiredCapabilities: string[] }
): ExplanationAgentOutput {
  const directEvidenceIds: string[] = [];
  decision.capabilityAlignments.forEach((align) => {
    align.evidenceIds.forEach((id) => {
      if (!directEvidenceIds.includes(id)) directEvidenceIds.push(id);
    });
  });

  const capabilityExplanations = decision.capabilityAlignments.map((align) => {
    const evidenceSnippets = align.evidenceIds
      .map((id) => canonicalEvidenceIndex[id]?.title || id)
      .join(', ');

    return {
      capabilityName: align.capabilityName,
      explanationText:
        align.evidenceSufficiency === 'sufficient_production_evidence'
          ? `Your profile demonstrates validated proficiency in ${align.capabilityName} grounded in: ${evidenceSnippets}.`
          : align.evidenceSufficiency === 'learning_exposure_only'
          ? `Your profile contains foundational coursework in ${align.capabilityName} (${evidenceSnippets}), but currently lacks practical production deliverables.`
          : `No recorded evidence was found in your canonical profile for ${align.capabilityName}.`,
      nature: 'direct_evidence' as const,
      referencedEvidenceIds: align.evidenceIds,
    };
  });

  const gapExplanations = decision.evidenceGaps.map((gap) => ({
    capabilityName: gap.capabilityName,
    explanationText: `Development area identified for ${gap.capabilityName}: ${gap.reason}.`,
    whyEvidenceIsMissing: `Missing ${gap.missingEvidenceType.replace('_', ' ')} evidence matching role requirements.`,
  }));

  const transferableExplanations = decision.transferableCapabilities.map((trans) => ({
    targetCapability: trans.targetCapability,
    sourceCapability: trans.sourceCapability,
    explanationText: `Your background in ${trans.sourceCapability} provides transferable foundation for ${trans.targetCapability}. Reason: ${trans.reason}`,
    nature: 'inferred_transferable' as const,
    referencedEvidenceIds: trans.sourceEvidenceIds,
  }));

  const roadmapNarrative = decision.roadmapMilestones.map((ms) => ({
    milestoneId: ms.id,
    title: ms.title,
    rationaleText: `Objective: ${ms.milestoneObjective || ms.title}. Verification: ${ms.verificationCondition || 'Outcome deliverable review'}.`,
  }));

  return {
    whyRoleAppears: {
      summaryText: `This role was matched based on your verified capabilities in ${roleSummary.department}. Overall alignment: ${decision.decision.coreAlignmentSummary}`,
      referencedEvidenceIds: directEvidenceIds,
    },
    capabilityExplanations,
    gapExplanations,
    transferableExplanations,
    nextActionExplanation: {
      actionTitle: decision.nextBestAction.actionTitle,
      explanationText: `Recommended next step: ${decision.nextBestAction.reason}`,
      expectedCareerOutcome: `Produces tangible ${decision.nextBestAction.expectedEvidenceType.replace('_', ' ')} evidence for ${decision.nextBestAction.targetCapability}.`,
    },
    roadmapNarrative,
  };
}
