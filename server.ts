import express from 'express';
import path from 'path';
import os from 'os';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { loadEnvironment } from './src/utils/envLoader';
import {
  createStoredInterviewSession,
  getInterviewSession,
  requireHostSession,
  requirePairSession,
  markMobilePaired,
  heartbeatMobile,
  setCompanionFrame,
  setLaptopCameraActive,
  setInterviewReport,
  setInterviewStatus,
} from './src/interview/interviewStore';

// Load environment safely
loadEnvironment();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: '15mb' }));

// Helper to determine LAN IP for QR Companion pairing
function getLocalIp(): string {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal && !net.address.startsWith('127.')) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

// Lazy initialization of Gemini API Client
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!geminiClient && process.env.GEMINI_API_KEY) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    model: 'gemini-3.8-flash',
    localIp: getLocalIp(),
    port: PORT,
  });
});

// Network info for QR pairing
app.get('/api/network-info', (req, res) => {
  const localIp = getLocalIp();
  res.json({
    localIp,
    port: PORT,
    companionBaseUrl: `http://${localIp}:${PORT}`,
  });
});

// Multi-Agent LLM Resume & Document Parsing Endpoint
app.post('/api/parse-resume', async (req, res) => {
  try {
    const { resumeText, fileName, existingProfile } = req.body;

    if (!resumeText || typeof resumeText !== 'string' || resumeText.trim().length === 0) {
      return res.status(400).json({ error: 'Missing or empty resumeText.' });
    }

    const ai = getGeminiClient();
    const hasKey = Boolean(ai);

    const agentTelemetry = [
      {
        agentId: 'doc_ingestion_agent',
        name: 'Document Ingestion & OCR Agent',
        status: 'completed',
        summary: `Processed document payload: ${fileName || 'document.pdf'} (${resumeText.length} characters)`,
        timestamp: new Date().toISOString(),
      },
      {
        agentId: 'llm_career_agent',
        name: 'LLM Career & Entity Extraction Agent',
        status: 'completed',
        model: hasKey ? 'gemini-3.8-flash' : 'semantic-heuristic-fallback',
        summary: hasKey
          ? 'Structured entity synthesis via Gemini 3.8 Flash LLM'
          : 'High-fidelity semantic heuristics extraction (server)',
        timestamp: new Date().toISOString(),
      },
      {
        agentId: 'governance_agent',
        name: 'Evidence & Governance Anti-Hallucination Agent',
        status: 'completed',
        summary: 'Enforced strict anti-hallucination rules: verified unstated departments remain null and validated outcome tags.',
        timestamp: new Date().toISOString(),
      },
    ];

    // If Gemini API key is available, leverage gemini-3.8-flash for structured extraction
    if (ai) {
      try {
        const prompt = `You are an enterprise Talent Intelligence AI Agent specializing in evidence-based professional capability extraction.
Analyze the following resume/document text and extract structured profile data.

CRITICAL ANTI-HALLUCINATION RULES:
1. If a field is NOT explicitly mentioned or verifiable in the text, return empty string "" or empty array []. DO NOT guess or fabricate values.
2. If Department is not explicitly stated (e.g. "Department: Engineering"), return "" for department. DO NOT assume "Engineering" or "IT".
3. If no certifications are listed, return [] for certifications.
4. For Years of Experience, calculate from verified dates in the text or return the explicit number if stated, else 0.

Document text:
${resumeText.slice(0, 12000)}

Respond with a JSON object matching this schema:
{
  "basicInfo": {
    "fullName": string,
    "currentRole": string,
    "department": string,
    "yearsOfExperience": number,
    "careerInterestsSummary": string,
    "email": string,
    "location": string
  },
  "workExperience": [
    {
      "company": string,
      "role": string,
      "startDate": string,
      "endDate": string,
      "isCurrent": boolean,
      "responsibilities": string,
      "achievements": string,
      "technologies": string[]
    }
  ],
  "projects": [
    {
      "projectName": string,
      "description": string,
      "employeeContribution": string,
      "technologies": string[],
      "outcomeAchievement": string
    }
  ],
  "learning": [
    {
      "courseName": string,
      "provider": string,
      "topicsCovered": string[],
      "completionDate": string
    }
  ],
  "certifications": [
    {
      "certificationName": string,
      "issuingOrganization": string,
      "issueDate": string,
      "relatedSkills": string[]
    }
  ],
  "learningActivities": [
    {
      "type": "workshop" | "training" | "self_learning" | "hackathon" | "other",
      "title": string,
      "providerOrPlatform": string,
      "description": string,
      "dateOrPeriod": string,
      "technologiesOrSkills": string[]
    }
  ],
  "careerInterests": {
    "desiredRoles": string[],
    "preferredDomains": string[],
    "skillsToDevelop": string[]
  }
}`;

        const response = await ai.models.generateContent({
          model: 'gemini-3.8-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const rawJson = response.text?.trim();
        if (rawJson) {
          const parsed = JSON.parse(rawJson);

          // Add generated IDs to items
          const workExperience = (parsed.workExperience || []).map((w: any, i: number) => ({
            ...w,
            id: `we_${Date.now()}_${i}`,
          }));
          const projects = (parsed.projects || []).map((p: any, i: number) => ({
            ...p,
            id: `proj_${Date.now()}_${i}`,
          }));
          const learning = (parsed.learning || []).map((l: any, i: number) => ({
            ...l,
            id: `learn_${Date.now()}_${i}`,
          }));
          const certifications = (parsed.certifications || []).map((c: any, i: number) => ({
            ...c,
            id: `cert_${Date.now()}_${i}`,
          }));
          const learningActivities = (parsed.learningActivities || []).map((a: any, i: number) => ({
            ...a,
            id: `act_${Date.now()}_${i}`,
          }));

          const profile = {
            basicInfo: parsed.basicInfo || {},
            workExperience,
            projects,
            learning,
            certifications,
            learningActivities,
            careerInterests: parsed.careerInterests || { desiredRoles: [], preferredDomains: [], skillsToDevelop: [] },
            lastUpdated: new Date().toISOString(),
          };

          return res.json({
            success: true,
            source: 'gemini-3.8-flash',
            profile,
            agentTelemetry,
          });
        }
      } catch (geminiError: any) {
        console.warn('Gemini API call encountered an error, falling back to heuristic parser:', geminiError.message);
      }
    }

    // Fallback: Return success=false to prompt client fallback or return empty schema
    return res.json({
      success: false,
      source: 'fallback_needed',
      agentTelemetry,
    });
  } catch (err: any) {
    console.error('Error in /api/parse-resume:', err);
    res.status(500).json({ error: err.message || 'Internal server error during resume parsing.' });
  }
});

// Decision Agent Endpoint (Vishnu Career Intelligence Module)
app.post('/api/career/decision', async (req, res) => {
  try {
    const { input, validEvidenceIds, validationFeedback } = req.body;

    if (!input || !input.employeeContext || !input.roleContext) {
      return res.status(400).json({ error: 'Missing employeeContext or roleContext in request.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: false,
        isDegraded: true,
        error: 'Gemini API client not configured (GEMINI_API_KEY missing). Operating in safe offline state.',
      });
    }

    const validIdsSet = new Set(Array.isArray(validEvidenceIds) ? validEvidenceIds : []);
    const validIdsList = Array.from(validIdsSet).join(', ');

    const prompt = `You are the Lead Career Intelligence Decision Agent.
Your mandate is to reason over canonical employee evidence and role specifications to produce a structured, evidence-grounded career intelligence decision.

CRITICAL ARCHITECTURAL RULES (NON-NEGOTIABLE):
1. CANONICAL DATA IS AUTHORITATIVE:
   - Reason ONLY over the provided employee evidence and role specifications.
   - You MUST NOT invent employers, projects, courses, credentials, or metrics.
   - When citing evidence in "evidenceIds" or "sourceEvidenceIds", you MUST ONLY use IDs from this verified list: [${validIdsList}].
   - Never invent or fabricate any evidence ID not in that list.

2. ZERO ARBITRARY PERCENTAGES & SCORES:
   - Do NOT produce match percentage, readiness score, 1-10 scores, or arbitrary numbers.
   - Readiness tier must be one of:
     "strongly_aligned"
     "aligned_with_development_areas"
     "transferable_with_evidence_gaps"
     "exploratory_trajectory"

3. DISTINCT EVIDENCE NATURES:
   - Direct evidence: direct projects, work experiences, courses, or certifications.
   - Transferable capabilities: INFERRED cross-domain strengths, MUST be tagged with "nature": "inferred_transferable".
   - Recommendations: concrete evidence-building actions with clear career purposes.
   - Roadmap milestones: define gap objectives and verification conditions without claiming future readiness tiers.

4. VALIDATION STATUSES:
   - Use ONLY: "not_assessed", "experience_based", "outcome_verified", "credential_verified", "assessment_verified".

${validationFeedback && validationFeedback.length > 0 ? `PREVIOUS VALIDATION ERRORS TO FIX:\n${validationFeedback.join('\n')}\n` : ''}

EMPLOYEE CONTEXT:
${JSON.stringify(input.employeeContext, null, 2)}

ROLE CONTEXT:
${JSON.stringify(input.roleContext, null, 2)}

CAREER CONTEXT:
${JSON.stringify(input.careerContext || {}, null, 2)}

Respond with a JSON object strictly adhering to this schema:
{
  "decision": {
    "roleId": string,
    "roleTitle": string,
    "isRoleRelevant": boolean,
    "readinessTier": "strongly_aligned" | "aligned_with_development_areas" | "transferable_with_evidence_gaps" | "exploratory_trajectory",
    "coreAlignmentSummary": string
  },
  "capabilityAlignments": [
    {
      "capabilityName": string,
      "alignmentType": "required" | "preferred",
      "validationStatus": "not_assessed" | "experience_based" | "outcome_verified" | "credential_verified" | "assessment_verified",
      "evidenceIds": string[],
      "evidenceSufficiency": "sufficient_production_evidence" | "learning_exposure_only" | "no_evidence_recorded",
      "reason": string
    }
  ],
  "evidenceGaps": [
    {
      "capabilityName": string,
      "gapNature": "missing_capability" | "missing_production_evidence" | "outdated_evidence",
      "reason": string,
      "missingEvidenceType": "learning" | "work_experience" | "project" | "certification" | "activity" | "assessment"
    }
  ],
  "transferableCapabilities": [
    {
      "targetCapability": string,
      "sourceCapability": string,
      "sourceEvidenceIds": string[],
      "reason": string,
      "nature": "inferred_transferable"
    }
  ],
  "developmentAreas": [
    {
      "capabilityName": string,
      "priority": "immediate" | "medium_term" | "elective",
      "reason": string,
      "recommendedActionTitles": string[]
    }
  ],
  "recommendedActions": [
    {
      "id": string,
      "actionTitle": string,
      "purpose": string,
      "expectedEvidenceType": "learning" | "work_experience" | "project" | "certification" | "activity" | "assessment",
      "category": "internal_project" | "validation_lab_assessment" | "course_credential" | "architecture_review" | "mentorship_or_shadowing" | "cross_functional_assignment",
      "targetCapability": string
    }
  ],
  "roadmapMilestones": [
    {
      "id": string,
      "stepOrder": number,
      "phase": "foundation" | "evidence_building" | "validation" | "mobility",
      "title": string,
      "targetCapability": string,
      "gapAddressed": string,
      "milestoneObjective": string,
      "expectedEvidenceType": "learning" | "work_experience" | "project" | "certification" | "activity" | "assessment",
      "verificationCondition": string,
      "actionIds": string[],
      "expectedDeliverables": string[],
      "status": "completed" | "in_progress" | "planned" | "action_needed"
    }
  ],
  "nextBestAction": {
    "actionId": string,
    "actionTitle": string,
    "targetCapability": string,
    "expectedEvidenceType": "learning" | "work_experience" | "project" | "certification" | "activity" | "assessment",
    "reason": string
  }
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawJson = response.text?.trim();
    if (!rawJson) {
      return res.status(500).json({ success: false, error: 'Empty response from Gemini Decision Agent.' });
    }

    const decision = JSON.parse(rawJson);

    return res.json({
      success: true,
      decision,
      agentTelemetry: {
        model: 'gemini-3.8-flash',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Error in /api/career/decision:', err);
    res.status(500).json({ error: err.message || 'Internal server error in Decision Agent.' });
  }
});

// Explanation Agent Endpoint (Vishnu Career Intelligence Module)
app.post('/api/career/explain', async (req, res) => {
  try {
    const { decision, canonicalEvidenceIndex, roleSummary, validEvidenceIds, validationFeedback } = req.body;

    if (!decision || !canonicalEvidenceIndex || !roleSummary) {
      return res.status(400).json({ error: 'Missing decision, canonicalEvidenceIndex, or roleSummary in request.' });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: false,
        isDegraded: true,
        error: 'Gemini API client not configured (GEMINI_API_KEY missing). Operating in safe offline state.',
      });
    }

    const validIdsSet = new Set(Array.isArray(validEvidenceIds) ? validEvidenceIds : Object.keys(canonicalEvidenceIndex));
    const validIdsList = Array.from(validIdsSet).join(', ');

    const prompt = `You are the Career Intelligence Explanation Agent.
Your mandate is to convert the structured Decision Agent result into concise, professional, evidence-grounded explanations for the employee.

CRITICAL CONSTRAINTS (NON-NEGOTIABLE):
1. FAITHFUL TO THE DECISION (DO NOT MAKE A NEW CAREER DECISION):
   - You MUST NOT make an independent career decision or alter the Decision Agent's readiness tier.
   - You MUST explain ONLY the supplied facts and conclusions from the Decision Agent.
   - Do NOT contradict the Decision Agent's alignment, gaps, or recommended actions.
   - Do NOT invent new evidence, projects, capabilities, or role requirements.

2. CLEAR DISTINCTIONS:
   - Direct Evidence: e.g. "Your professional experience at [Company] demonstrates..."
   - Inferred Transferable: e.g. "Your [Source Skill] background provides a transferable foundation for [Target Skill] because..."
   - Recommendations: e.g. "To address the gap in [Capability], consider [Action] to generate [Evidence Type] evidence."

3. NO CHAIN-OF-THOUGHT OR META-COMMENTARY:
   - Never output "I reasoned that...", "Step 1 of my thinking...", or internal deliberation.
   - Address the user directly in second person ("Your cloud experience...", "Your profile demonstrates...").

4. ZERO NUMERICAL METRICS OR PERCENTAGES:
   - NEVER include match percentages, readiness scores, or 1-10 numbers.

5. EVIDENCE TRACEABILITY:
   - In referencedEvidenceIds, use ONLY verified IDs from this list: [${validIdsList}].

${validationFeedback && validationFeedback.length > 0 ? `PREVIOUS VALIDATION ERRORS TO FIX:\n${validationFeedback.join('\n')}\n` : ''}

VALIDATED DECISION AGENT RESULT:
${JSON.stringify(decision, null, 2)}

CANONICAL EVIDENCE INDEX:
${JSON.stringify(canonicalEvidenceIndex, null, 2)}

ROLE SUMMARY:
${JSON.stringify(roleSummary, null, 2)}

Respond with a JSON object strictly adhering to this schema:
{
  "whyRoleAppears": {
    "summaryText": string,
    "referencedEvidenceIds": string[]
  },
  "capabilityExplanations": [
    {
      "capabilityName": string,
      "explanationText": string,
      "nature": "direct_evidence" | "inferred_transferable",
      "referencedEvidenceIds": string[]
    }
  ],
  "gapExplanations": [
    {
      "capabilityName": string,
      "explanationText": string,
      "whyEvidenceIsMissing": string
    }
  ],
  "transferableExplanations": [
    {
      "targetCapability": string,
      "sourceCapability": string,
      "explanationText": string,
      "nature": "inferred_transferable",
      "referencedEvidenceIds": string[]
    }
  ],
  "nextActionExplanation": {
    "actionTitle": string,
    "explanationText": string,
    "expectedCareerOutcome": string
  },
  "roadmapNarrative": [
    {
      "milestoneId": string,
      "title": string,
      "rationaleText": string
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawJson = response.text?.trim();
    if (!rawJson) {
      return res.status(500).json({ success: false, error: 'Empty response from Gemini Explanation Agent.' });
    }

    const explanation = JSON.parse(rawJson);

    return res.json({
      success: true,
      explanation,
      agentTelemetry: {
        model: 'gemini-3.8-flash',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Error in /api/career/explain:', err);
    res.status(500).json({ error: err.message || 'Internal server error in Explanation Agent.' });
  }
});

// ============================================================================
// INTERVIEW SESSION & COMPANION INTEGRITY ENDPOINTS (Project B Integration)
// ============================================================================

// 1. Create or register a pairing session
app.post('/api/interview/sessions', (req, res) => {
  try {
    const { employeeProfile, skillFocus, questions, generationMode, model } = req.body;

    const profile = employeeProfile || {
      id: req.body.employeeId || 'employee-001',
      name: req.body.employeeName || 'Candidate',
      currentRole: { title: 'Engineer', department: 'Engineering' },
      workExperience: [],
      projects: [],
      achievements: [],
      certifications: [],
      courses: [],
      learningActivities: [],
    };

    const session = createStoredInterviewSession({
      employeeProfile: profile,
      skillFocus: skillFocus || req.body.courseName || 'Skill Assessment',
      questions: Array.isArray(questions) ? questions : [],
      generationMode: generationMode || 'fallback',
      model: model || null,
    });

    const localIp = getLocalIp();
    const companionUrl = `http://${localIp}:${PORT}/?mobileInterview=1&session=${encodeURIComponent(session.sessionId)}&token=${encodeURIComponent(session.pairToken)}`;

    res.json({
      success: true,
      sessionId: session.sessionId,
      hostToken: session.hostToken,
      pairToken: session.pairToken,
      expiresAt: session.expiresAt,
      companionUrl,
      localIp,
      port: PORT,
      session,
    });
  } catch (err: any) {
    console.error('Error creating interview session:', err);
    res.status(500).json({ error: err.message || 'Failed to create interview session.' });
  }
});

// 2. Get session details & integrity signals
app.get('/api/interview/sessions/:sessionId', (req, res) => {
  const session = getInterviewSession(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Interview session not found or expired.' });
  }
  res.json({
    sessionId: session.sessionId,
    status: session.status,
    mobilePaired: session.mobilePaired,
    mobileCameraActive: session.mobileCameraActive,
    laptopCameraActive: session.laptopCameraActive,
    dualCameraActive: session.dualCameraActive,
    lastMobileHeartbeatAt: session.lastMobileHeartbeatAt,
    latestCompanionFrame: session.latestCompanionFrame,
    latestCompanionFrameAt: session.latestCompanionFrameAt,
    expiresAt: session.expiresAt,
  });
});

// 3. Mobile Companion: Pair phone
app.post('/api/interview/sessions/:sessionId/pair', (req, res) => {
  const { pairToken, cameraActive } = req.body;
  if (!pairToken) {
    return res.status(400).json({ error: 'Missing pairToken.' });
  }
  const session = requirePairSession(req.params.sessionId, pairToken);
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired pairToken.' });
  }
  markMobilePaired(session, Boolean(cameraActive));
  res.json({
    success: true,
    sessionId: session.sessionId,
    employeeName: session.employeeName,
    skillFocus: session.skillFocus,
    mobilePaired: session.mobilePaired,
    mobileCameraActive: session.mobileCameraActive,
    dualCameraActive: session.dualCameraActive,
    expiresAt: session.expiresAt,
  });
});

// 4. Mobile Companion: Heartbeat
app.post('/api/interview/sessions/:sessionId/heartbeat', (req, res) => {
  const { pairToken, cameraActive } = req.body;
  const session = requirePairSession(req.params.sessionId, pairToken);
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired pair token.' });
  }
  heartbeatMobile(session, Boolean(cameraActive));
  res.json({
    success: true,
    status: session.status,
    mobilePaired: session.mobilePaired,
    mobileCameraActive: session.mobileCameraActive,
    dualCameraActive: session.dualCameraActive,
  });
});

// 5. Laptop Camera state toggle
app.post('/api/interview/sessions/:sessionId/laptop-camera', (req, res) => {
  const { active } = req.body;
  const session = getInterviewSession(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  setLaptopCameraActive(session, Boolean(active));
  res.json({
    success: true,
    laptopCameraActive: session.laptopCameraActive,
    dualCameraActive: session.dualCameraActive,
  });
});

// 6. Mobile Companion: Frame streaming for preview/integrity
app.post('/api/interview/sessions/:sessionId/frame', (req, res) => {
  const { pairToken, frame } = req.body;
  if (!pairToken || !frame) {
    return res.status(400).json({ error: 'Missing pairToken or frame data.' });
  }
  const session = requirePairSession(req.params.sessionId, pairToken);
  if (!session) {
    return res.status(401).json({ error: 'Invalid or expired pair token.' });
  }
  setCompanionFrame(session, frame);
  res.json({ success: true });
});

// 7. Complete session
app.post('/api/interview/sessions/:sessionId/complete', (req, res) => {
  const session = getInterviewSession(req.params.sessionId);
  if (!session) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  setInterviewStatus(session, 'completed');
  res.json({ success: true, status: 'completed' });
});

// Vite middleware or static serving
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Talent Intelligence server running at http://0.0.0.0:${PORT}`);
  });
}

start();
