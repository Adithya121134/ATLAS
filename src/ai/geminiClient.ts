import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.8-flash';

// Single shared, lazily-initialized Gemini client for the whole server.
let aiClient: GoogleGenAI | null = null;
let lastUsedKey: string | null = null;

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim());
}

export function getGeminiModel(): string {
  return GEMINI_MODEL;
}

export function logGeminiStartupStatus(): void {
  const configured = isGeminiConfigured();
  console.log(`[TalentAI] Gemini configured: ${configured}`);
  console.log(`[TalentAI] Model: ${GEMINI_MODEL}`);
}

export function resetGeminiClient(): void {
  aiClient = null;
  lastUsedKey = null;
}

export function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) {
    aiClient = null;
    lastUsedKey = null;
    return null;
  }

  // Reinitialize if key changed (e.g. during test transitions)
  if (!aiClient || lastUsedKey !== key) {
    try {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      lastUsedKey = key;
    } catch (err: any) {
      console.warn('[TalentAI] Failed to initialize Gemini client instance:', err?.message || 'unknown error');
      aiClient = null;
      lastUsedKey = null;
    }
  }

  return aiClient;
}

