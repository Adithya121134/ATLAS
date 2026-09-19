import { getGeminiClient, GEMINI_MODEL } from '../ai/geminiClient';
import { AgentIntent } from '../agentTypes';

// -----------------------------------------------------------------------
// Intent Router
// Deterministic keyword routing first (cheap, reliable, no network call)
// for clearly-structured actions. Falls back to a lightweight Gemini
// classification only for open-ended natural-language messages, and
// falls back further to 'career_question' if classification is
// unavailable or ambiguous. Intentionally simple, per requirements.
// -----------------------------------------------------------------------

const KNOWN_INTENTS: AgentIntent[] = [
  'analyze_profile',
  'match_roles',
  'analyze_skill_gap',
  'generate_roadmap',
  'career_question',
  'workforce_search',
  'career_planning',
];

export async function routeIntent(message: string, hasTargetRole: boolean): Promise<AgentIntent> {
  const m = message.toLowerCase().trim();

  // Deterministic short-circuits for exact known action keywords.
  if (/^analyze( my)? profile$/.test(m) || m === 'analyze_profile') return 'analyze_profile';
  if (/^match roles$/.test(m) || m === 'match_roles') return 'match_roles';
  if (/^(analyze )?skill gap$/.test(m) || m === 'analyze_skill_gap') return 'analyze_skill_gap';
  if (/^generate roadmap$/.test(m) || m === 'generate_roadmap') return 'generate_roadmap';

  // Deterministic keyword heuristics for HR / workforce requests.
  if (/find employees|find candidates|who has|which employees|workforce/.test(m)) {
    return 'workforce_search';
  }

  // Combined "can I become X / what do I need" style requests trigger the
  // full career_planning pipeline (discovery -> match -> gap -> roadmap).
  const asksBecome = /can i become|how do i become|transition (in)?to/.test(m);
  const asksWhatsMissing = /what (am i missing|do i need|should i learn|should i do next)/.test(m);
  if (asksBecome && asksWhatsMissing) return 'career_planning';
  if (asksBecome) return 'career_planning';

  if (/what roles fit|which roles fit|roles (would )?suit me|match my (skills|profile)/.test(m)) {
    return 'match_roles';
  }
  if (/what (am i missing|skills am i missing)|skill gap/.test(m)) {
    return hasTargetRole ? 'analyze_skill_gap' : 'career_question';
  }
  if (/what should i learn|roadmap|learning plan|development plan/.test(m)) {
    return hasTargetRole ? 'generate_roadmap' : 'career_question';
  }

  // Ambiguous natural language: try Gemini classification, else default.
  const ai = getGeminiClient();
  if (ai) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: [{ role: 'user', parts: [{ text: message }] }],
        config: {
          systemInstruction: `Classify the employee's message into exactly one of these intents: ${KNOWN_INTENTS.join(
            ', '
          )}. Respond with only the intent string, nothing else.`,
          temperature: 0,
        },
      });
      const raw = (response.text || '').trim().toLowerCase().replace(/[^a-z_]/g, '');
      if ((KNOWN_INTENTS as string[]).includes(raw)) {
        return raw as AgentIntent;
      }
    } catch (err) {
      console.error('Intent Router: Gemini classification failed, defaulting to career_question.', err);
    }
  }

  return 'career_question';
}
