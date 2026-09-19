import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

/**
 * Explicit environment loading for local development and production.
 *
 * Precedence:
 * 1. Pre-existing process.env variables (shell/container overrides) - NEVER overwritten
 * 2. .env.local (local developer overrides)
 * 3. .env (default project configuration)
 *
 * Does not expose or log sensitive API keys.
 */
export function loadEnvironment(baseDir: string = process.cwd()): {
  loadedFiles: string[];
  geminiConfigured: boolean;
} {
  const loadedFiles: string[] = [];

  const candidateFiles = ['.env.local', '.env'];

  for (const file of candidateFiles) {
    const fullPath = path.resolve(baseDir, file);
    if (fs.existsSync(fullPath)) {
      try {
        // dotenv.config by default does NOT overwrite existing process.env variables.
        // Loading .env.local first ensures it takes precedence over .env, while preserving
        // any variables already set in process.env.
        dotenv.config({ path: fullPath, override: false });
        loadedFiles.push(file);
      } catch {
        // Silently skip corrupted or unreadable files without leaking paths/content
      }
    }
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());

  return {
    loadedFiles,
    geminiConfigured,
  };
}
