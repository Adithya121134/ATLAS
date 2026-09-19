# ATLAS — AI-Powered Talent Intelligence & Internal Mobility Platform

> **Discover capability. Validate evidence. Match opportunity. Build careers.**

ATLAS is an AI-powered internal talent intelligence platform designed to help organizations understand what employees can actually do—not only what their current job title says.

It combines **evidence-based employee profiling, hidden-skill discovery, internal role matching, skill-gap analysis, career development, adaptive skill validation interviews, and HR workforce intelligence** in one platform.

Repository: [Adithya121134/ATLAS](https://github.com/Adithya121134/ATLAS)

---

## Problem Statement

Organizations already hold a large amount of employee information across resumes, work history, projects, certifications, learning records, performance evidence, and internal systems. The problem is that this information is often fragmented, static, and difficult to turn into useful career or workforce decisions.

Traditional internal mobility systems usually depend heavily on:

- current job titles;
- manually entered skills;
- resumes that quickly become outdated;
- certifications without enough evidence of practical understanding;
- keyword-based job matching;
- limited visibility into transferable or hidden capabilities;
- generic learning recommendations;
- manual HR searches across disconnected data.

This creates several challenges:

1. **Employee capability is underestimated.** Valuable skills demonstrated in projects, mentoring, leadership, cross-functional work, or self-learning may never appear in a formal job title.
2. **Internal opportunities are difficult to discover.** Employees may be suitable for roles or projects that they do not know exist.
3. **Role matching can be shallow.** Matching by keywords alone does not explain why a person fits a role or what evidence supports the recommendation.
4. **Skill gaps are not actionable.** Employees may know they are missing skills without knowing how to build evidence for them.
5. **Credentials alone are not enough.** A completed course or certification is useful evidence, but it does not always demonstrate applied understanding.
6. **HR lacks a live view of organizational capability.** Hidden talent, emerging skills, workforce gaps, project availability, and internal mobility opportunities can remain invisible.

### Challenge

Build a system that can continuously understand employee capabilities from multiple evidence sources, discover explicit and hidden skills, match people to internal opportunities, identify development gaps, recommend career actions, validate learning through additional evidence, and provide useful workforce intelligence to HR—while keeping humans responsible for employment decisions.

---

# Our Solution

ATLAS creates a continuously evolving **talent intelligence layer** around employee evidence.

Instead of treating an employee profile as a static resume, ATLAS builds a capability profile from:

- work experience;
- project contributions;
- technologies used;
- measurable outcomes;
- certifications;
- completed learning;
- workshops and hackathons;
- mentoring and leadership evidence;
- validation interview evidence;
- career interests;
- internal role requirements.

The platform provides two connected workspaces:

### Employee Workspace

Employees can:

- create or import a professional profile;
- analyze their capability evidence;
- discover explicit, transferable, hidden, and emerging skills;
- review an evidence timeline;
- validate learning and claimed skills;
- complete an adaptive AI interview;
- explore internal role opportunities;
- understand skill gaps;
- receive evidence-grounded career roadmaps.

### HR / Workforce Workspace

HR and talent teams can:

- view the workforce talent directory;
- create and manage internal roles;
- search employees by capability and availability;
- discover hidden organizational talent;
- inspect talent radar signals;
- identify workforce gaps;
- explore staffing scenarios;
- review summarized skill-validation evidence.

---

# Core Innovation: Evidence Before Claims

ATLAS separates different kinds of evidence instead of treating every skill claim as equally trustworthy.

Typical validation states include:

| Validation state | Meaning |
|---|---|
| `not_assessed` | Learning or self-reported exposure exists but has not been validated |
| `experience_based` | Supported by recorded professional experience |
| `outcome_verified` | Supported by a project or measurable deliverable |
| `credential_verified` | Supported by a certification or credential |
| `assessment_verified` | Additional evidence collected through a validation assessment/interview |

A certification therefore becomes **one evidence source**, not automatic proof of professional mastery.

---

# End-to-End Employee Flow

```mermaid
flowchart TD
    A[Employee Profile / Resume] --> B[Evidence Extraction]
    B --> C[Talent & Skill Intelligence]
    C --> D[Dynamic Capability Profile]
    D --> E[Internal Role Matching]
    E --> F[Skill Gap Analysis]
    F --> G[Career Roadmap]

    D --> H[Validation Lab]
    H --> I[Adaptive AI Skill Interview]
    I --> J[Interview Evidence]
    J --> D

    D --> K[Career Assistant / Explanations]
```

---

# AI Skill Validation Interview

One of the major additions to ATLAS is an evidence-collection interview for courses, certifications, and claimed skills.

The goal is **not to accuse an employee of fraud**. The goal is to collect additional evidence before treating a credential as proof of applied capability.

```text
Course / Certification / Claimed Skill
                ↓
        Validation Scope
                ↓
       Interview Planner
                ↓
       AI Interview Agent
                ↓
       3D AI Interviewer
                ↓
      Voice or Text Answer
                ↓
         Answer Evaluator
                ↓
       Evidence Synthesizer
                ↓
     Skill Validation Report
                ↓
     Employee Evidence Profile
```

### Adaptive validation

The existing validation architecture contains:

- **Course Analyzer** — defines the allowed course/skill scope;
- **Interview Planner** — chooses concepts and interview depth;
- **Interview Agent** — produces questions within the allowed scope;
- **Answer Evaluator** — identifies demonstrated, partial, unclear, and incorrect concepts;
- **Interview Orchestrator** — decides whether to advance, simplify, follow up, or conclude;
- **Evidence Synthesizer** — converts the completed interview into structured validation evidence.

The enhanced interview module additionally contributes:

- Gemini-backed question generation/evaluation where enabled;
- explicit `gemini` versus `fallback` execution modes;
- 3D interviewer presentation;
- browser speech input and speech output;
- QR-based phone companion pairing;
- optional laptop and phone camera integrity signals;
- short-lived interview sessions;
- separate host and mobile pairing tokens;
- final interview evidence report.

---

# 3D AI Interviewer

ATLAS uses a browser-based 3D interviewer powered by **Three.js** and the **TalkingHead** runtime.

The avatar is a presentation layer only. It does not decide what question to ask.

```text
Interview Planner / Agent
          ↓
      Question Text
          ↓
      TalkingAvatar
          ↓
3D facial animation + speech
```

If 3D rendering or avatar loading fails, the interview is designed to remain usable through normal text controls.

---

# Voice Interaction

The interview workspace supports browser-native speech features:

- `SpeechRecognition` / `webkitSpeechRecognition` for answer transcription where available;
- `speechSynthesis` for interviewer speech;
- editable text before submission;
- full typed-answer fallback when speech APIs are unavailable.

Voice is an accessibility and usability feature—it is not mandatory for completing an interview.

---

# QR Phone Companion & Interview Integrity Signals

The desktop interview can generate a short-lived QR code that pairs a phone with the interview session.

```mermaid
flowchart LR
    A[Desktop Interview] --> B[Short-Lived QR]
    B --> C[Phone Companion]
    C --> D[Pair Token Validation]
    D --> E[Heartbeat]
    C --> F[Optional Camera]
    A --> G[Optional Laptop Camera]
    E --> H[Integrity Signals]
    F --> H
    G --> H
```

The paired phone can provide:

- session pairing confirmation;
- heartbeat / connectivity status;
- optional phone camera state;
- optional laptop camera state;
- dual-camera status when both are active.

> **Important:** these are additional interview-integrity signals. They do **not** guarantee that cheating is impossible and they do not independently determine whether someone passes or fails an interview.

---

# Internal Role Matching & Career Intelligence

ATLAS compares employee evidence with internal role requirements and produces explainable career intelligence.

The platform combines two approaches:

### Deterministic workforce matching

HR talent search computes role compatibility from canonical skill and experience data rather than asking an LLM to invent a percentage.

The current matching implementation weights:

- required capabilities: **70%**;
- preferred capabilities: **20%**;
- experience compatibility: **10%**.

Availability and current project commitments are kept as separate workforce-planning signals.

### Evidence-grounded career agents

Career decision and explanation agents operate over an authoritative evidence index.

The AI is instructed to:

- cite only valid evidence IDs;
- avoid fabricated employers, projects, metrics, or credentials;
- avoid arbitrary LLM readiness percentages;
- distinguish direct evidence from inferred transferable capability;
- return structured readiness tiers;
- provide concrete evidence-building actions.

---

# Agentic Architecture

The hardened agentic layer adds an intent router, orchestrator, specialized agents, and session-scoped state.

```mermaid
flowchart TD
    U[Employee / HR Request] --> R[Intent Router]
    R --> O[Career Orchestrator]

    O --> T[Talent Discovery Agent]
    O --> M[Role Matching Agent]
    O --> S[Skill Gap Agent]
    O --> C[Career Roadmap Agent]
    O --> A[Career Assistant Agent]
    O --> I[Interview Validation Agent]
    O --> W[Workforce Intelligence Agent]

    T --> ST[(Session-Scoped Agent State)]
    M --> ST
    S --> ST
    C --> ST
    A --> ST
    I --> ST
    W --> ST
```

Key properties of the hardened agent layer include:

- employee input allow-listing and sanitization;
- profile fingerprinting and stale-state invalidation;
- state isolation by session and employee;
- explicit handling of unknown target roles;
- deterministic fallbacks where supported;
- visible Gemini/fallback execution mode;
- server-side Gemini credentials only.

---

# HR Workforce Intelligence

The HR workspace includes:

- **Executive Dashboard** — high-level workforce capability overview;
- **Talent Directory** — canonical employee talent profiles;
- **Internal Roles** — role creation and specification management;
- **Talent Search** — skills, experience, department, and availability filtering;
- **Talent Radar** — visibility into hidden, transferable, and potential capabilities;
- **Staffing Simulator** — scenario-based workforce composition;
- **Employee Talent Detail** — evidence, skills, projects, availability, and validation summaries.

The same canonical employee dataset is used across employee and HR modules so profile updates can propagate into workforce intelligence.

---

# Resume & Profile Intelligence

ATLAS supports a resume/profile onboarding workflow with:

- text and structured profile ingestion;
- work history extraction;
- project extraction;
- technology extraction;
- course and certification extraction;
- career-interest extraction;
- anti-hallucination rules for missing data;
- conflict review before profile updates.

The reviewed prototype contains both local development extraction logic and a Gemini-backed server endpoint for structured resume parsing.

---

# Full Technology Stack

## Frontend

| Technology | Purpose |
|---|---|
| **React 19** | Main application UI |
| **TypeScript 7** | Typed frontend and backend development |
| **Vite 8** | Development server and frontend build |
| **Tailwind CSS 4** | Utility-first styling through the Vite plugin |
| **Motion** | UI animation and interaction |
| **Lucide React** | Interface icons |
| **React Context** | Auth, employee, validation, and HR application state |

## Backend

| Technology | Purpose |
|---|---|
| **Node.js** | Server runtime |
| **Express 4.21** | REST API and production static hosting |
| **tsx** | TypeScript server execution during development |
| **esbuild** | Production backend bundling |
| **dotenv** | Environment configuration |

## AI / Agentic Layer

| Technology | Purpose |
|---|---|
| **Google GenAI SDK (`@google/genai`)** | Gemini model integration |
| **Gemini model configured in source: `gemini-3.8-flash`** | Resume extraction, career reasoning, talent/interview AI calls |
| **Intent Router** | Classifies career and workforce requests |
| **Career Orchestrator** | Coordinates specialized agents |
| **Evidence validation schemas** | Constrains AI output to known evidence |
| **Deterministic fallback engines** | Keeps supported workflows available when Gemini is unavailable |

## 3D / Interview Experience

| Technology | Purpose |
|---|---|
| **Three.js 0.180** | 3D/WebGL rendering |
| **TalkingHead** | Browser-based talking 3D avatar and facial animation |
| **GLB avatar assets** | Local interviewer models |
| **Web Speech API** | Speech recognition and browser TTS |
| **MediaDevices / `getUserMedia`** | Optional laptop and mobile camera access |
| **QRCode.js** | QR pairing for the mobile interview companion |

## Data & Prototype Persistence

| Technology | Purpose |
|---|---|
| **Browser `localStorage`** | Employee, role, validation, auth-demo, and talent data persistence |
| **Browser `sessionStorage`** | Temporary navigation/session state |
| **Server in-memory Maps** | Agent state, rate limiting, and short-lived interview sessions |
| **Canonical TypeScript models** | Shared employee, role, evidence, career, and validation contracts |

## Testing & Quality

| Technology | Purpose |
|---|---|
| **TypeScript compiler (`tsc --noEmit`)** | Static type verification |
| **Node test runner** | Agent/interview unit tests in the hardened module |
| **Vite production build** | Frontend build verification |
| **esbuild production bundle** | Backend build verification |

---

# Main Application Routes

## Employee

```text
/employee/dashboard
/employee/profile
/employee/skills
/employee/evidence
/employee/validation
/employee/interview
/employee/opportunities
/employee/roadmap
```

## HR

```text
/hr/dashboard
/hr/talent
/hr/roles
/hr/talent-search
/hr/talent-radar
/hr/scenario-simulator
```

---

# Main API Surface

The combined architecture uses a single Express backend.

| Endpoint | Purpose |
|---|---|
| `GET /api/health` | Service and Gemini configuration status |
| `POST /api/parse-resume` | Structured resume/profile extraction |
| `POST /api/career/decision` | Evidence-grounded career decision agent |
| `POST /api/career/explain` | Career explanation agent |
| `GET /api/roles` | Internal role catalog |
| `POST /api/talent-intelligence/analyze` | Talent discovery analysis |
| `POST /api/agent` | Agentic career/workforce orchestration |
| `GET /api/network-ip` | Local-network URL helper for phone pairing |
| `POST /api/interview/sessions` | Create validation interview session |
| `GET /api/interview/sessions/:sessionId` | Read host interview session state |
| `POST /api/interview/sessions/:sessionId/pair` | Pair mobile companion |
| `POST /api/interview/sessions/:sessionId/heartbeat` | Mobile heartbeat |
| `POST /api/interview/sessions/:sessionId/laptop-camera` | Update laptop-camera signal |
| `POST /api/interview/sessions/:sessionId/frame` | Optional companion frame signal in the prototype |
| `POST /api/interview/sessions/:sessionId/answers` | Submit and evaluate an interview answer |
| `POST /api/interview/sessions/:sessionId/complete` | Complete session and generate report |

---

# Responsible AI & Safety Principles

ATLAS is designed as **decision support**, not an autonomous employment decision-maker.

The system should never independently perform:

- hiring;
- rejection;
- promotion;
- termination;
- disciplinary action.

### Evidence governance

ATLAS uses several safeguards:

- server-side Gemini API keys;
- allow-listed employee fields in the hardened agentic layer;
- evidence-linked career decisions;
- output validation against known evidence IDs;
- explicit Gemini/fallback status;
- no silent replacement of unknown target roles;
- separate direct, inferred, and recommendation evidence;
- short-lived interview pairing tokens;
- separate desktop host and mobile pairing tokens;
- camera permission controlled by the browser/user;
- no claim that camera pairing guarantees interview integrity.

Protected or sensitive characteristics should not be used for talent ranking or interview evaluation.

---

# Project Structure

```text
ATLAS/
├── src/
│   ├── components/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── skills/
│   │   ├── validation/
│   │   ├── opportunities/
│   │   ├── roadmap/
│   │   └── hr/
│   ├── context/
│   │   ├── AuthContext.tsx
│   │   ├── EmployeeContext.tsx
│   │   ├── ValidationContext.tsx
│   │   └── HRContext.tsx
│   ├── services/
│   │   ├── auth/
│   │   ├── resume/
│   │   ├── validation/
│   │   ├── career/
│   │   ├── hr/
│   │   └── storage/
│   ├── agents/                 # hardened agentic layer after merge
│   ├── orchestrator/           # intent router + career orchestrator
│   ├── interview/              # short-lived interview session handling
│   ├── lib/talkinghead/        # local 3D avatar runtime
│   ├── types/
│   └── data/
├── public/
│   └── avatars/
├── tests/
├── server.ts
├── package.json
├── vite.config.ts
├── .env.example
├── THIRD_PARTY_NOTICES.md
└── README.md
```

---

# Getting Started

## 1. Clone the repository

```bash
git clone https://github.com/Adithya121134/ATLAS.git
cd ATLAS
```

## 2. Install dependencies

```bash
npm ci
```

If the lockfile has intentionally changed during integration, regenerate it once with:

```bash
npm install
```

and commit the resulting `package-lock.json` together with the dependency changes.

## 3. Configure environment variables

Copy `.env.example` to `.env.local`.

### Windows CMD

```bat
copy .env.example .env.local
```

### PowerShell / macOS / Linux

```bash
cp .env.example .env.local
```

Then configure:

```env
GEMINI_API_KEY=your_real_gemini_api_key
PORT=3001
```

Never commit `.env.local` or a real API key.

## 4. Start development server

```bash
npm run dev
```

Open the URL printed by the server. The integrated base currently uses port `3001` unless `PORT` is overridden.

## 5. Production build

```bash
npm run lint
npm run build
npm start
```

If the final merged package retains the hardened interview test script, also run:

```bash
npm test
```

---

# Recommended Demo Flow

A strong end-to-end demonstration is:

```text
1. Sign in as Employee
        ↓
2. Import / complete employee profile
        ↓
3. Run capability analysis
        ↓
4. Show evidence-backed skills and hidden capability
        ↓
5. Open an internal role
        ↓
6. Show role alignment + development gaps
        ↓
7. Open Validation Lab
        ↓
8. Select a certification/course
        ↓
9. Start AI validation interview
        ↓
10. Show 3D interviewer
        ↓
11. Pair phone using QR
        ↓
12. Answer by voice or text
        ↓
13. Show adaptive evidence collection
        ↓
14. Complete validation report
        ↓
15. Show updated evidence profile
        ↓
16. Switch to HR workspace
        ↓
17. Show Talent Directory / Search / Radar
```

---

# Example Use Case

An employee has completed a **Machine Learning certification** and worked on a fraud-detection project.

ATLAS does not simply convert the certificate into a high proficiency score.

Instead it can combine:

```text
Certification evidence
+ Project evidence
+ Work history
+ Validation interview evidence
= Richer capability evidence
```

The employee can then compare that evidence with a **Machine Learning Platform Engineer** role, understand which capabilities are already demonstrated, identify missing evidence or skills, and receive a development roadmap.

HR can discover the same employee through internal talent search without relying only on the employee's current job title.

---

# Prototype Limitations

ATLAS is currently a hackathon/prototype implementation and still has production gaps:

- primary talent data is stored in browser `localStorage`;
- mock authentication is used by default; a production auth adapter is only stubbed;
- agent state and interview sessions are in memory and disappear on server restart;
- interview sessions are short-lived (the hardened module uses a 45-minute TTL);
- internal role catalogs and demo workforce data are seeded locally;
- local resume PDF/DOCX extraction is lightweight and is not a full enterprise OCR pipeline;
- some AI workflows have deterministic fallback behavior when Gemini is unavailable;
- phone-camera pairing provides an integrity signal, not anti-cheat proof;
- a real database, object storage, audit log, SSO, RBAC, encryption policy, and enterprise HRIS connectors are still required for production deployment;
- demo avatar assets must be reviewed/replaced for commercial licensing.

---

# Future Scope

Potential next steps include:

- enterprise SSO / OAuth / SAML;
- production database and encrypted evidence storage;
- HRIS / LMS / ATS connectors;
- verified certification-provider integrations;
- persistent agent state;
- organization-specific role ontologies;
- semantic/vector talent search;
- project-team formation recommendations;
- mentor matching;
- learning-platform integrations;
- audit trails and consent controls;
- multilingual interviews;
- organization-owned 3D avatar assets;
- production-grade observability and evaluation.

---

# Third-Party Components

The interview module uses third-party open-source components including:

- **TalkingHead** — MIT-licensed 3D avatar library;
- **Three.js** — 3D/WebGL rendering;
- **QRCode.js** — MIT-licensed QR rendering.

Some example/demo avatar assets may have licensing terms different from the library code. Replace demo models with organization-owned or appropriately licensed assets before commercial deployment.

See `THIRD_PARTY_NOTICES.md` in the integrated repository for attribution details.

---

# Key Principle

> **ATLAS does not ask only “What is your job title?”**  
> It asks **“What capabilities can your evidence demonstrate, what can you grow into, and where inside the organization can those capabilities create value?”**

#   A T L A S  
 