import { getGeminiClient, GEMINI_MODEL } from '../ai/geminiClient';
import { AgentState } from '../agentTypes';

// -----------------------------------------------------------------------
// Career Assistant Agent
// Answers employee questions ONLY using the employee's actual accumulated
// AgentState (talent profile, role matches, skill gaps, roadmap) that the
// orchestrator has already computed deterministically. This is explicitly
// NOT a generic chatbot: if the state has no relevant data yet, the agent
// says so rather than inventing an answer.
// -----------------------------------------------------------------------

function buildStateContext(state: AgentState): string {
  const parts: string[] = [];
  if (state.talentProfile) {
    parts.push(
      `Talent profile summary: role=${state.talentProfile.employeeSummary.analyzedRole}, level=${state.talentProfile.employeeSummary.experienceLevel}, domain=${state.talentProfile.employeeSummary.primaryDomain}.`
    );
    const explicit = state.talentProfile.explicitTechnicalSkills.slice(0, 8).map((s) => `${s.skill} [evidence: ${s.evidence}]`);
    const hidden = state.talentProfile.hiddenSkillsInferred.slice(0, 8).map((s) => `${s.skill} [evidence: ${s.evidence}]`);
    const transferable = state.talentProfile.transferableSkills.slice(0, 8).map((s) => `${s.skill} [evidence: ${s.evidence}]`);
    parts.push(`Explicit skills with evidence: ${explicit.join('; ') || 'none recorded'}.`);
    parts.push(`Hidden/inferred skills with evidence: ${hidden.join('; ') || 'none recorded'}.`);
    parts.push(`Transferable skills with evidence: ${transferable.join('; ') || 'none recorded'}.`);
  }
  if (state.roleMatches && state.roleMatches.length > 0) {
    parts.push(
      'Role matches: ' +
        state.roleMatches
          .slice(0, 5)
          .map((m) => `${m.title} (${m.matchScore}% match, missing: ${m.missingSkills.join(', ') || 'none'})`)
          .join('; ')
    );
  }
  if (state.skillGapAnalysis) {
    parts.push(
      `Skill gap analysis for ${state.skillGapAnalysis.targetRoleTitle}: readiness=${state.skillGapAnalysis.readinessEstimate}%, priority gaps: ${state.skillGapAnalysis.priorityGaps.map((g) => g.skill).join(', ') || 'none'}.`
    );
  }
  if (state.careerRoadmap) {
    parts.push(
      `Career roadmap for ${state.careerRoadmap.targetRoleTitle} (${state.careerRoadmap.totalEstimatedDuration}): ` +
        state.careerRoadmap.steps.map((s) => s.step).join('; ')
    );
  }
  return parts.join('\n');
}

export async function runCareerAssistantAgent(question: string, state: AgentState): Promise<string> {
  const context = buildStateContext(state);

  if (!context) {
    return "I don't have an analyzed talent profile for you yet. Ask me to analyze your profile first (e.g. \"analyze my profile\") so I can answer this using your actual evidence.";
  }

  const ai = getGeminiClient();
  if (!ai) {
    return deterministicAssistantAnswer(question, state);
  }

  try {
    const systemPrompt = `You are the Career Assistant Agent inside an internal talent mobility platform. Answer the employee's question using ONLY the agent state context provided below — never invent skills, scores, or roles that are not present in it. If the state doesn't contain enough information to answer, say so and suggest which action (analyze profile, match roles, skill gap analysis, generate roadmap) would provide it. Be concise and evidence-grounded. Scores are AI/deterministic estimates, not objective employment decisions. Do not claim guaranteed suitability, promotion, or hiring outcomes.\n\nAGENT STATE CONTEXT:\n${context}`;
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: [{ role: 'user', parts: [{ text: question }] }],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.3,
      },
    });
    return response.text?.trim() || deterministicAssistantAnswer(question, state);
  } catch (err) {
    console.error('Career Assistant Agent: Gemini call failed, using deterministic fallback.', err);
    return deterministicAssistantAnswer(question, state);
  }
}

function deterministicAssistantAnswer(question: string, state: AgentState): string {
  const q = question.toLowerCase();

  // FIX: when the orchestrator has already resolved a specific target role
  // for this request (skillGapAnalysis / careerRoadmap present), prefer
  // that over the generic top role match — otherwise a "Can I become an
  // ML Engineer?" question could answer about an unrelated role that
  // merely scored highest overall, contradicting the skill-gap/roadmap
  // data returned in the same response.
  if (state.careerRoadmap && state.skillGapAnalysis && (q.includes('become') || q.includes('learn') || q.includes('next') || q.includes('missing') || q.includes('need') || q.includes('gap') || q.includes('roadmap'))) {
    const gaps = state.skillGapAnalysis.priorityGaps.map((g) => g.skill);
    const nextStep = state.careerRoadmap.steps[0];
    return `For ${state.skillGapAnalysis.targetRoleTitle}, your readiness is ${state.skillGapAnalysis.readinessEstimate}%. ${
      gaps.length > 0 ? `Priority gaps: ${gaps.join(', ')}.` : 'No priority skill gaps remain.'
    }${nextStep ? ` Next step: "${nextStep.step}" (${nextStep.approximateDuration}).` : ''}`;
  }

  if (state.skillGapAnalysis && (q.includes('missing') || q.includes('gap') || q.includes('need') || q.includes('become'))) {
    const gaps = state.skillGapAnalysis.priorityGaps.map((g) => g.skill);
    return `For ${state.skillGapAnalysis.targetRoleTitle}, your readiness is ${state.skillGapAnalysis.readinessEstimate}%. ${
      gaps.length > 0 ? `Priority gaps: ${gaps.join(', ')}.` : 'No priority gaps remain.'
    }`;
  }

  if (state.careerRoadmap && (q.includes('learn') || q.includes('next') || q.includes('roadmap'))) {
    const nextStep = state.careerRoadmap.steps[0];
    return nextStep
      ? `Your next recommended step toward ${state.careerRoadmap.targetRoleTitle} is: "${nextStep.step}" (${nextStep.approximateDuration}).`
      : 'No roadmap steps are available yet.';
  }

  if (state.roleMatches && (q.includes('role') || q.includes('fit') || q.includes('become'))) {
    const top = state.roleMatches[0];
    return `Based on your analyzed profile, your best current match is ${top.title} at ${top.matchScore}% (department: ${top.department}). ${
      top.missingSkills.length > 0 ? `Remaining gaps: ${top.missingSkills.join(', ')}.` : 'No major skill gaps identified.'
    }`;
  }

  if (state.talentProfile) {
    return `Your analyzed profile shows explicit skills in ${state.talentProfile.explicitTechnicalSkills.map((s) => s.skill).join(', ') || 'no recorded areas'}. Ask me about role fit, skill gaps, or a learning roadmap for more specific guidance.`;
  }

  return "I don't have enough analyzed data to answer that yet.";
}
