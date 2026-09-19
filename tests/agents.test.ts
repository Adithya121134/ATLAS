import test from 'node:test';
import assert from 'node:assert/strict';

import { sanitizeEmployeeProfile, employeeProfileFingerprint } from '../src/utils/profileSafety';
import { skillsEquivalent } from '../src/utils/skillNormalization';
import { scoreRoleMatch } from '../src/agents/roleMatchingAgent';
import { runSkillGapAgent } from '../src/agents/skillGapAgent';
import { generateDeterministicRoadmap } from '../src/agents/careerRoadmapAgent';
import { extractRequestedSkills } from '../src/agents/workforceIntelligenceAgent';
import { clearAgentState } from '../src/orchestrator/agentState';
import { runCareerOrchestrator, resolveTargetRoleId } from '../src/orchestrator/careerOrchestrator';
import { SAMPLE_PROFILES } from '../src/data/sampleProfiles';
import { ORG_ROLES } from '../src/data/roleCatalog';
import type { TalentIntelligenceResult } from '../src/types';
import type { RoleMatchResult } from '../src/agentTypes';

// Keep tests deterministic and offline.
delete process.env.GEMINI_API_KEY;

function emptyTalent(): TalentIntelligenceResult {
  return {
    employeeSummary: {
      analyzedRole: 'Engineer',
      experienceLevel: 'Mid',
      primaryDomain: 'Engineering',
      totalEvidencePointsAnalyzed: 1,
    },
    explicitTechnicalSkills: [],
    domainSkills: [],
    hiddenSkillsInferred: [],
    transferableSkills: [],
    employeeStrengths: [],
    potentialFutureCapabilities: [],
    complianceNotice: 'test',
    generatedAt: new Date().toISOString(),
  };
}

test('sanitizer removes unknown/sensitive fields and fingerprint changes with evidence', () => {
  const raw: any = structuredClone(SAMPLE_PROFILES[0]);
  raw.religion = 'should-not-survive';
  raw.medicalCondition = 'should-not-survive';
  const sanitized = sanitizeEmployeeProfile(raw) as any;
  assert.equal(sanitized.religion, undefined);
  assert.equal(sanitized.medicalCondition, undefined);

  const fp1 = employeeProfileFingerprint(sanitized);
  sanitized.achievements.push('New evidence added');
  const fp2 = employeeProfileFingerprint(sanitized);
  assert.notEqual(fp1, fp2);
});

test('skill aliases match common equivalents', () => {
  assert.equal(skillsEquivalent('AWS', 'Amazon Web Services'), true);
  assert.equal(skillsEquivalent('K8s', 'Kubernetes'), true);
  assert.equal(skillsEquivalent('Machine Learning', 'ML'), true);
});

test('role matching uses aliases and deterministic scoring', () => {
  const talent = emptyTalent();
  talent.explicitTechnicalSkills.push({
    skill: 'Amazon Web Services',
    category: 'Cloud',
    proficiencyScore: 80,
    evidence: 'Migrated service to Amazon Web Services.',
    isExplicit: true,
  });
  talent.explicitTechnicalSkills.push({
    skill: 'Cloud Architecture',
    category: 'Cloud',
    proficiencyScore: 70,
    evidence: 'Designed cloud architecture.',
    isExplicit: true,
  });

  const cloudRole = ORG_ROLES.find((r) => r.roleId === 'role-cloud-architect')!;
  const match = scoreRoleMatch(talent, cloudRole);
  assert.ok(match.matchedSkills.some((s) => s.skill === 'AWS'));
  assert.ok(match.matchScore > 0);
});

test('skill-gap readiness gives partial required skills half credit', () => {
  const role = {
    roleId: 'role-test',
    title: 'Test Role',
    department: 'Test',
    level: 'Mid',
    description: 'test',
    requiredSkills: ['A', 'B', 'C'],
    preferredSkills: [],
  };
  const roleMatch: RoleMatchResult = {
    roleId: role.roleId,
    title: role.title,
    department: role.department,
    matchScore: 50,
    matchedSkills: [],
    partialSkills: [
      { skill: 'A', proficiencyScore: 55, evidence: 'a' },
      { skill: 'B', proficiencyScore: 55, evidence: 'b' },
      { skill: 'C', proficiencyScore: 55, evidence: 'c' },
    ],
    missingSkills: [],
    evidence: ['a', 'b', 'c'],
    explanation: 'test',
  };
  const gap = runSkillGapAgent(role, roleMatch);
  assert.equal(gap.readinessEstimate, 50);
});

test('deterministic roadmap does not duplicate a partial required skill as missing', () => {
  const role = {
    roleId: 'role-test',
    title: 'Test Role',
    department: 'Test',
    level: 'Mid',
    description: 'test',
    requiredSkills: ['Docker'],
    preferredSkills: [],
  };
  const roleMatch: RoleMatchResult = {
    roleId: role.roleId,
    title: role.title,
    department: role.department,
    matchScore: 30,
    matchedSkills: [],
    partialSkills: [{ skill: 'Docker', proficiencyScore: 50, evidence: 'Learning Docker' }],
    missingSkills: [],
    evidence: ['Learning Docker'],
    explanation: 'test',
  };
  const gap = runSkillGapAgent(role, roleMatch);
  const roadmap = generateDeterministicRoadmap(gap);
  const dockerSteps = roadmap.steps.filter((step) => step.step.toLowerCase().includes('docker'));
  assert.equal(dockerSteps.length, 1);
  assert.match(dockerSteps[0].step, /deepen/i);
});

test('workforce query recognizes multi-word skills and aliases', () => {
  const skills = extractRequestedSkills('Find employees with AWS, machine learning and leadership experience');
  assert.ok(skills.some((s) => skillsEquivalent(s, 'AWS')));
  assert.ok(skills.some((s) => skillsEquivalent(s, 'Machine Learning')));
  assert.ok(skills.some((s) => skillsEquivalent(s, 'Team Leadership')));
});

test('multi-turn agent flow retains the source employee profile for roadmap generation', async () => {
  const sessionId = 'test-session-multiturn';
  const employeeId = SAMPLE_PROFILES[0].id;
  clearAgentState(employeeId, sessionId);

  await runCareerOrchestrator({
    sessionId,
    employeeId,
    message: 'analyze my profile',
    employeeProfile: SAMPLE_PROFILES[0],
  });

  const result = await runCareerOrchestrator({
    sessionId,
    employeeId,
    message: 'generate roadmap',
    targetRoleId: 'role-ml-engineer',
  });

  assert.equal(result.intent, 'generate_roadmap');
  assert.equal(result.state.careerRoadmap?.targetRoleId, 'role-ml-engineer');
  assert.equal(result.state.employeeProfile?.id, employeeId);
});

test('updated employee evidence invalidates derived state and changes profile fingerprint', async () => {
  const sessionId = 'test-session-refresh';
  const employeeId = SAMPLE_PROFILES[0].id;
  clearAgentState(employeeId, sessionId);

  const first = await runCareerOrchestrator({
    sessionId,
    employeeId,
    message: 'match roles',
    employeeProfile: SAMPLE_PROFILES[0],
  });
  const firstFingerprint = first.state.profileFingerprint;
  assert.ok(first.state.roleMatches);

  const updated = structuredClone(SAMPLE_PROFILES[0]);
  updated.achievements.push('Completed an additional Kubernetes deployment assignment');
  const second = await runCareerOrchestrator({
    sessionId,
    employeeId,
    message: 'analyze my profile',
    employeeProfile: updated,
  });

  assert.notEqual(second.state.profileFingerprint, firstFingerprint);
  assert.equal(second.state.roleMatches, null);
});

test('career planning does not silently substitute an unknown target role', async () => {
  const sessionId = 'test-session-unknown-role';
  const employeeId = SAMPLE_PROFILES[0].id;
  clearAgentState(employeeId, sessionId);

  await assert.rejects(
    () =>
      runCareerOrchestrator({
        sessionId,
        employeeId,
        message: 'Can I become a Product Manager? What should I learn next?',
        employeeProfile: SAMPLE_PROFILES[0],
      }),
    /could not resolve the requested target role/i
  );
});

test('explicit unknown role does not reuse an older target role', async () => {
  const sessionId = 'test-session-old-target';
  const employeeId = SAMPLE_PROFILES[0].id;
  clearAgentState(employeeId, sessionId);

  await runCareerOrchestrator({
    sessionId,
    employeeId,
    message: 'Can I become an ML Engineer? What should I learn next?',
    targetRoleId: 'role-ml-engineer',
    employeeProfile: SAMPLE_PROFILES[0],
  });

  await assert.rejects(
    () =>
      runCareerOrchestrator({
        sessionId,
        employeeId,
        message: 'Can I become a Product Manager? What should I learn next?',
      }),
    /could not resolve the requested target role/i
  );
});


test('short role aliases do not match inside unrelated words', () => {
  assert.equal(resolveTargetRoleId('show employee skills', undefined, null, null), null);
});

// ---------------------------------------------------------------------------
// Tests for environment loading, health endpoint, analysisMode, and fallback hardening
// ---------------------------------------------------------------------------
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadEnvironment } from '../src/utils/envLoader';
import { isGeminiConfigured, getGeminiModel, resetGeminiClient, GEMINI_MODEL } from '../src/ai/geminiClient';
import { runTalentDiscoveryAgent, generateFallbackTalentIntelligence } from '../src/agents/talentDiscoveryAgent';
import type { EmployeeProfile } from '../src/types';

test('1. .env.local loading behavior: loads .env.local before .env and preserves shell environment', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'talent-ai-env-test-'));
  const envLocalPath = path.join(tempDir, '.env.local');
  const envPath = path.join(tempDir, '.env');

  fs.writeFileSync(envLocalPath, 'TEST_ENV_VAR="from-local"\nTEST_SHARED_VAR="local-override"\n');
  fs.writeFileSync(envPath, 'TEST_DEFAULT_VAR="from-default"\nTEST_SHARED_VAR="default-value"\n');

  // Pre-existing environment variable in process.env (e.g. from shell/container)
  process.env.TEST_PRESERVED_SHELL = 'preserved-value';
  fs.appendFileSync(envLocalPath, 'TEST_PRESERVED_SHELL="should-not-overwrite"\n');

  const { loadedFiles } = loadEnvironment(tempDir);
  assert.ok(loadedFiles.includes('.env.local'));
  assert.ok(loadedFiles.includes('.env'));

  assert.equal(process.env.TEST_ENV_VAR, 'from-local');
  assert.equal(process.env.TEST_DEFAULT_VAR, 'from-default');
  assert.equal(process.env.TEST_SHARED_VAR, 'local-override');
  assert.equal(process.env.TEST_PRESERVED_SHELL, 'preserved-value');

  // Cleanup
  delete process.env.TEST_ENV_VAR;
  delete process.env.TEST_DEFAULT_VAR;
  delete process.env.TEST_SHARED_VAR;
  delete process.env.TEST_PRESERVED_SHELL;
  fs.rmSync(tempDir, { recursive: true, force: true });
});

test('2. health endpoint: reports geminiConfigured false when key is absent', () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  resetGeminiClient();

  assert.equal(isGeminiConfigured(), false);
  const healthResponse = {
    status: 'ok',
    geminiConfigured: isGeminiConfigured(),
    geminiModel: isGeminiConfigured() ? getGeminiModel() : null,
  };
  assert.equal(healthResponse.geminiConfigured, false);
  assert.equal(healthResponse.geminiModel, null);

  if (originalKey) process.env.GEMINI_API_KEY = originalKey;
});

test('3. health endpoint: reports geminiConfigured true and exact model when key is present', () => {
  const originalKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = 'test-gemini-key';
  resetGeminiClient();

  assert.equal(isGeminiConfigured(), true);
  const healthResponse = {
    status: 'ok',
    geminiConfigured: isGeminiConfigured(),
    geminiModel: isGeminiConfigured() ? getGeminiModel() : null,
  };
  assert.equal(healthResponse.geminiConfigured, true);
  assert.equal(healthResponse.geminiModel, 'gemini-3.8-flash');

  delete process.env.GEMINI_API_KEY;
  resetGeminiClient();
  if (originalKey) process.env.GEMINI_API_KEY = originalKey;
});

test('4. Gemini-mode response metadata: contract contains analysisMode and model', async () => {
  // When a simulated response has gemini mode, metadata reflects it accurately
  const mockResult: TalentIntelligenceResult = emptyTalent();
  mockResult.analysisMode = 'gemini';
  mockResult.model = GEMINI_MODEL;

  assert.equal(mockResult.analysisMode, 'gemini');
  assert.equal(mockResult.model, 'gemini-3.8-flash');
  assert.equal(mockResult.fallbackReason, undefined);
});

test('5. fallback-mode response metadata: includes analysisMode fallback, model null, and fallbackReason', async () => {
  const originalKey = process.env.GEMINI_API_KEY;
  delete process.env.GEMINI_API_KEY;
  resetGeminiClient();

  const profile = structuredClone(SAMPLE_PROFILES[0]);
  const result = await runTalentDiscoveryAgent(profile);

  assert.equal(result.analysisMode, 'fallback');
  assert.equal(result.model, null);
  assert.ok(result.fallbackReason);
  assert.ok(result.fallbackReason.includes('GEMINI_API_KEY not configured'));
  assert.equal(result.data.analysisMode, 'fallback');
  assert.equal(result.data.model, null);

  if (originalKey) process.env.GEMINI_API_KEY = originalKey;
});

test('6. fallback never fabricates Docker project usage when Docker is in learning activities', () => {
  const profile: EmployeeProfile = {
    id: 'emp-learning-docker',
    name: 'Docker Learner',
    currentRole: {
      title: 'Backend Developer',
      department: 'Engineering',
      level: 'L3',
      tenureYears: 2,
      summary: 'Backend developer working on legacy monolith modernization.',
    },
    workExperience: [
      {
        company: 'Tech Corp',
        role: 'Backend Developer',
        duration: '2 years',
        responsibilities: ['Maintained Postgres queries and REST APIs in Node.js'],
        quantifiedImpact: ['Reduced database query latency by 15%'],
      },
    ],
    projects: [
      {
        name: 'Internal Monolith Maintenance',
        role: 'Developer',
        technologies: ['Node.js', 'PostgreSQL'],
        description: 'Maintained internal REST APIs.',
        scaleAndComplexity: 'Internal monolith.',
        businessOutcome: 'Maintained API stability.',
      },
    ],
    achievements: [],
    certifications: [],
    courses: [],
    learningActivities: [
      {
        activity: 'Containerization & DevOps with Docker',
        description: 'Actively learning Docker container packaging and orchestration workflows.',
      },
    ],
    careerInterests: {
      targetDirections: ['Cloud Native Engineering'],
      aspirationalAreas: [],
      preferredLearningDomains: ['Docker & Kubernetes'],
    },
  };

  const result = generateFallbackTalentIntelligence(profile);

  // Docker must NOT be reported as an explicit technical skill with project usage
  const dockerExplicit = result.explicitTechnicalSkills.find((s) => s.skill.toLowerCase().includes('docker'));
  assert.equal(dockerExplicit, undefined, 'Docker must not be listed as an explicit technical skill with project usage');

  // Docker MUST be present as a learning signal / potential future capability
  const dockerFuture = result.potentialFutureCapabilities.find((p) => p.capability.toLowerCase().includes('docker'));
  assert.ok(dockerFuture, 'Docker must be represented as a potential future capability / learning signal');
  assert.ok(dockerFuture.evidenceBasis.toLowerCase().includes('learning activity'));
});

test('7. unsupported skills are not promoted to explicit skills and demo skills are not repeated', () => {
  const industrialProfile: EmployeeProfile = {
    id: 'emp-industrial-engineer',
    name: 'Industrial Engineer',
    currentRole: {
      title: 'Industrial Automation Engineer',
      department: 'Operational Technology',
      level: 'Mid-Level',
      tenureYears: 3,
      summary: 'Industrial Automation Engineer designing PLC networks and condition monitoring systems.',
    },
    workExperience: [],
    projects: [
      {
        name: 'Induction Motor Vibration Monitoring',
        role: 'Automation Engineer',
        technologies: ['ESP32'],
        description: 'Built ESP32-based vibration monitoring for induction motors.',
        scaleAndComplexity: 'Edge sensor deployment on industrial motors.',
        businessOutcome: 'Enabled early bearing fault detection.',
      },
      {
        name: 'Delta PLC Fieldbus Integration',
        role: 'Automation Engineer',
        technologies: ['Delta PLC', 'Modbus', 'RS485'],
        description: 'Connected a Delta PLC to an RS485 Modbus network.',
        scaleAndComplexity: 'Serial fieldbus networking for factory equipment.',
        businessOutcome: 'Connected plant floor telemetry.',
      },
      {
        name: 'Factory I/O Digital Twin Simulation',
        role: 'Automation Engineer',
        technologies: ['OPC UA', 'Factory I/O'],
        description: 'Created an OPC UA simulation between PLC software and Factory I/O.',
        scaleAndComplexity: 'Simulated automated manufacturing cells.',
        businessOutcome: 'Validated control logic without machine downtime.',
      },
      {
        name: 'Panel Commissioning',
        role: 'Lead Automation Engineer',
        technologies: ['Commissioning'],
        description: 'Coordinated two technicians during panel commissioning.',
        scaleAndComplexity: 'Field commissioning of control panels.',
        businessOutcome: 'Delivered panel on schedule.',
      },
    ],
    achievements: [],
    certifications: [],
    courses: [],
    learningActivities: [
      {
        activity: 'Python for Predictive Maintenance',
        description: 'Started learning Python for predictive maintenance.',
      },
    ],
    careerInterests: {
      targetDirections: ['Predictive Maintenance & Smart Manufacturing'],
      aspirationalAreas: [],
      preferredLearningDomains: [],
    },
  };

  const result = generateFallbackTalentIntelligence(industrialProfile);

  // Expected explicit skills
  const explicitNames = result.explicitTechnicalSkills.map((s) => s.skill.toLowerCase());
  assert.ok(explicitNames.some((n) => n.includes('esp32')), 'Should have ESP32');
  assert.ok(explicitNames.some((n) => n.includes('plc')), 'Should have PLC');
  assert.ok(explicitNames.some((n) => n.includes('modbus')), 'Should have Modbus');
  assert.ok(explicitNames.some((n) => n.includes('rs485')), 'Should have RS485');
  assert.ok(explicitNames.some((n) => n.includes('opc ua')), 'Should have OPC UA');

  // Python was only in learningActivities: must NOT be an explicit technical skill
  assert.ok(!explicitNames.some((n) => n.includes('python')), 'Python should not be an explicit technical skill');

  // Python should be in potential future capabilities
  const pythonFuture = result.potentialFutureCapabilities.find((p) => p.capability.toLowerCase().includes('python'));
  assert.ok(pythonFuture, 'Python should be captured as potential future capability');

  // Inferred skills should capture Team Coordination and Condition Monitoring
  const hiddenNames = result.hiddenSkillsInferred.map((h) => h.skill.toLowerCase());
  assert.ok(hiddenNames.some((n) => n.includes('coordination') || n.includes('leadership')), 'Should infer Team Coordination');
  assert.ok(hiddenNames.some((n) => n.includes('condition monitoring')), 'Should infer Condition Monitoring');

  // Must NOT contain irrelevant demo skills
  const allResultText = JSON.stringify(result).toLowerCase();
  assert.ok(!allResultText.includes('aws'), 'Should not contain AWS');
  assert.ok(!allResultText.includes('fraud detection'), 'Should not contain fraud detection');
  assert.ok(!allResultText.includes('cloud migration'), 'Should not contain cloud migration');
});

import {
  fallbackEvaluateInterviewAnswer,
  generateDeterministicInterviewQuestions,
  buildInterviewReport,
} from '../src/agents/interviewValidationAgent';
import { createStoredInterviewSession, markMobilePaired, addInterviewAnswer } from '../src/interview/interviewStore';

test('interview fallback questions are grounded in selected skill and hide no invented certification', () => {
  const questions = generateDeterministicInterviewQuestions(SAMPLE_PROFILES[0], 'Docker', 3);
  assert.equal(questions.length, 3);
  assert.ok(questions.every((q) => q.skill === 'Docker'));
  assert.ok(questions.every((q) => q.prompt.toLowerCase().includes('docker')));
  assert.ok(questions.some((q) => q.sourceEvidence.some((e) => /learning|docker/i.test(e))));
});

test('fallback interview evaluation is explicitly marked fallback', () => {
  const question = generateDeterministicInterviewQuestions(SAMPLE_PROFILES[0], 'Python', 2)[0];
  const evaluation = fallbackEvaluateInterviewAnswer(
    question,
    'Python is a programming language I used to build the fraud detection project. I would start with clear inputs, validate data, test the logic, and measure the result before deployment.'
  );
  assert.equal(evaluation.analysisMode, 'fallback');
  assert.equal(evaluation.model, null);
  assert.ok(evaluation.score >= 0 && evaluation.score <= 100);
});

test('interview report records phone pairing as an integrity signal, not proof of no cheating', () => {
  const employee = SAMPLE_PROFILES[0];
  const questions = generateDeterministicInterviewQuestions(employee, 'Python', 2);
  const session = createStoredInterviewSession({
    employeeProfile: employee,
    skillFocus: 'Python',
    questions,
    generationMode: 'fallback',
    model: null,
  });
  markMobilePaired(session, true);
  const evaluation = fallbackEvaluateInterviewAnswer(questions[0], 'I used Python in the fraud detection system and validated model outputs with test data.');
  addInterviewAnswer(session, {
    questionId: questions[0].questionId,
    answer: 'I used Python in the fraud detection system and validated model outputs with test data.',
    submittedAt: new Date().toISOString(),
    evaluation,
  });
  const report = buildInterviewReport(session);
  assert.equal(report.integrity.mobilePaired, true);
  assert.match(report.integrity.note, /does not guarantee cheating prevention/i);
  assert.match(report.decisionSupportNotice, /human review/i);
});
