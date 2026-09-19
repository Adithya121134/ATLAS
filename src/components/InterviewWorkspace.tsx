import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BadgeCheck,
  Camera,
  CameraOff,
  CheckCircle2,
  Copy,
  Eye,
  Mic,
  MicOff,
  Play,
  QrCode as QrIcon,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Video,
  Volume2,
} from 'lucide-react';
import type { EmployeeProfile, TalentIntelligenceResult } from '../types';
import type { InterviewAnswerEvaluation, InterviewReport, PublicInterviewQuestion } from '../interviewTypes';
import { QrCode } from './QrCode';
import { TalkingAvatar, TalkingAvatarHandle } from './TalkingAvatar';

interface InterviewWorkspaceProps {
  profile: EmployeeProfile;
  talentResult: TalentIntelligenceResult | null;
}

interface InterviewSessionResponse {
  sessionId: string;
  hostToken: string;
  pairToken: string;
  employeeName: string;
  skillFocus: string;
  status: string;
  questions: PublicInterviewQuestion[];
  answers: Array<{ questionId: string; answer: string; evaluation: InterviewAnswerEvaluation }>;
  currentQuestionIndex: number;
  generationMode: 'gemini' | 'fallback';
  model: string | null;
  mobilePaired: boolean;
  mobileCameraActive: boolean;
  laptopCameraActive?: boolean;
  dualCameraActive?: boolean;
  latestCompanionFrame?: string | null;
  latestCompanionFrameAt?: string | null;
  lastMobileHeartbeatAt: string | null;
  report: InterviewReport | null;
}

declare global {
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }
}

function uniqueSkills(profile: EmployeeProfile, result: TalentIntelligenceResult | null): string[] {
  const values = new Set<string>();
  result?.explicitTechnicalSkills.forEach((item) => values.add(item.skill));
  result?.domainSkills.forEach((item) => values.add(item.skill));
  result?.hiddenSkillsInferred.forEach((item) => values.add(item.skill));
  result?.transferableSkills.forEach((item) => values.add(item.skill));
  profile.projects.forEach((project) => project.technologies.forEach((skill) => values.add(skill)));
  profile.certifications.forEach((cert) => values.add(cert.name.replace(/ certification$/i, '').trim()));
  return Array.from(values).filter(Boolean).slice(0, 24);
}

export const InterviewWorkspace: React.FC<InterviewWorkspaceProps> = ({ profile, talentResult }) => {
  const skills = useMemo(() => uniqueSkills(profile, talentResult), [profile, talentResult]);
  const [skillFocus, setSkillFocus] = useState(skills[0] || 'Technical Skill');
  const [session, setSession] = useState<InterviewSessionResponse | null>(null);
  const [answer, setAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<InterviewAnswerEvaluation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [phoneBaseUrl, setPhoneBaseUrl] = useState(() => window.location.origin);

  // Laptop Camera State
  const laptopVideoRef = useRef<HTMLVideoElement | null>(null);
  const laptopStreamRef = useRef<MediaStream | null>(null);
  const [laptopCameraActive, setLaptopCameraActive] = useState(false);
  const [laptopCameraLoading, setLaptopCameraLoading] = useState(false);

  const avatarRef = useRef<TalkingAvatarHandle | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (skills.length && !skills.includes(skillFocus)) setSkillFocus(skills[0]);
  }, [skills, skillFocus]);

  useEffect(() => {
    fetch('/api/network-ip')
      .then((res) => res.json())
      .then((data) => {
        if (data?.url && (/localhost|127\.0\.0\.1/.test(window.location.hostname))) {
          setPhoneBaseUrl(data.url);
        }
      })
      .catch(() => {});
  }, []);

  const currentQuestion = session?.questions[session.currentQuestionIndex] || null;
  const pairUrl = session
    ? `${phoneBaseUrl.replace(/\/$/, '')}/?mobileInterview=1&session=${encodeURIComponent(session.sessionId)}&token=${encodeURIComponent(session.pairToken)}`
    : '';

  // Laptop camera start/stop
  const startLaptopCamera = async () => {
    setLaptopCameraLoading(true);
    setError(null);
    try {
      if (laptopStreamRef.current) {
        laptopStreamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      laptopStreamRef.current = stream;
      if (laptopVideoRef.current) {
        laptopVideoRef.current.srcObject = stream;
        laptopVideoRef.current.play().catch(() => {});
      }
      setLaptopCameraActive(true);

      // Notify server if session is open
      if (session) {
        fetch(`/api/interview/sessions/${encodeURIComponent(session.sessionId)}/laptop-camera`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hostToken: session.hostToken, active: true }),
        }).catch(() => {});
      }
    } catch (err: any) {
      console.warn('[LaptopCamera] Failed to start:', err);
      setError('Laptop webcam permission not granted. Please allow camera access in browser settings.');
      setLaptopCameraActive(false);
    } finally {
      setLaptopCameraLoading(false);
    }
  };

  const stopLaptopCamera = () => {
    if (laptopStreamRef.current) {
      laptopStreamRef.current.getTracks().forEach((t) => t.stop());
      laptopStreamRef.current = null;
    }
    if (laptopVideoRef.current) {
      laptopVideoRef.current.srcObject = null;
    }
    setLaptopCameraActive(false);
    if (session) {
      fetch(`/api/interview/sessions/${encodeURIComponent(session.sessionId)}/laptop-camera`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostToken: session.hostToken, active: false }),
      }).catch(() => {});
    }
  };

  const createSession = async () => {
    setBusy(true);
    setError(null);
    setEvaluation(null);
    try {
      const response = await fetch('/api/interview/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeProfile: profile, skillFocus, questionCount: 3 }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Unable to create interview session.');
      setSession(payload);
      setAnswer('');

      // Auto-start laptop camera if not yet running
      if (!laptopCameraActive) {
        startLaptopCamera().catch(() => {});
      } else {
        fetch(`/api/interview/sessions/${encodeURIComponent(payload.sessionId)}/laptop-camera`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hostToken: payload.hostToken, active: true }),
        }).catch(() => {});
      }

      window.setTimeout(() => payload.questions?.[0]?.prompt && avatarRef.current?.speak(payload.questions[0].prompt), 600);
    } catch (err: any) {
      setError(err.message || 'Unable to create interview session.');
    } finally {
      setBusy(false);
    }
  };

  // High-frequency status & companion frame polling (1.5s)
  useEffect(() => {
    if (!session) return;
    const timer = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/interview/sessions/${encodeURIComponent(session.sessionId)}`, {
          headers: { 'X-Interview-Host-Token': session.hostToken },
        });
        if (!response.ok) return;
        const payload = await response.json();
        setSession((current) =>
          current
            ? {
                ...current,
                ...payload,
                hostToken: current.hostToken,
                pairToken: current.pairToken,
              }
            : current
        );
      } catch {
        // Silent status polling
      }
    }, 1500);
    return () => window.clearInterval(timer);
  }, [session?.sessionId, session?.hostToken]);

  // Clean up laptop camera stream on unmount
  useEffect(() => () => {
    laptopStreamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const submitAnswer = async () => {
    if (!session || !currentQuestion || !answer.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/interview/sessions/${encodeURIComponent(session.sessionId)}/answers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostToken: session.hostToken, questionId: currentQuestion.questionId, answer }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Unable to evaluate answer.');
      setEvaluation(payload.evaluation);
      if (payload.evaluation?.score !== undefined) {
        avatarRef.current?.reactToEvaluation(payload.evaluation.score);
      }
      setSession((current) =>
        current
          ? {
              ...current,
              ...payload.session,
              hostToken: current.hostToken,
              pairToken: current.pairToken,
              report: payload.report || payload.session?.report || null,
            }
          : current
      );
      setAnswer('');
      if (payload.nextQuestion?.prompt) {
        window.setTimeout(() => avatarRef.current?.speak(payload.nextQuestion.prompt), 900);
      }
    } catch (err: any) {
      setError(err.message || 'Unable to evaluate answer.');
    } finally {
      setBusy(false);
    }
  };

  const toggleSpeechRecognition = () => {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      return;
    }
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      setError('Browser speech recognition is unavailable. Type your answer instead.');
      return;
    }
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onresult = (event: any) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setAnswer(transcript.trim());
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const copyPairLink = async () => {
    if (!pairUrl) return;
    try {
      await navigator.clipboard.writeText(pairUrl);
    } catch {
      /* no-op */
    }
  };

  const localhostWarning = /localhost|127\.0\.0\.1/.test(phoneBaseUrl);

  // Dual camera calculation
  const phoneCameraActive = Boolean(session?.mobileCameraActive && session?.latestCompanionFrame);
  const isDualCoverage = laptopCameraActive && phoneCameraActive;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
      {/* Module Header Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-semibold text-slate-950">AI Skill Validation Interview</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 max-w-3xl">
              Simulate technical skill validation with an animated 3D AI interviewer and dual-angle proctoring (Laptop Webcam + Phone Companion) to avoid blindspots.
            </p>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs font-medium text-slate-600">
              Skill to validate
              <select
                value={skillFocus}
                onChange={(e) => setSkillFocus(e.target.value)}
                className="block mt-1 min-w-52 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {skills.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={createSession}
              disabled={busy}
              className="h-10 px-4 rounded-lg bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 flex items-center gap-2 shadow-sm transition-all"
            >
              {session ? <RefreshCw className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {busy ? 'Preparing…' : session ? 'New interview' : 'Start interview'}
            </button>
          </div>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 font-medium">{error}</div>}

      {!session ? (
        /* Pre-interview welcome and overview */
        <div className="grid lg:grid-cols-2 gap-5">
          <TalkingAvatar ref={avatarRef} />
          <div className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-center space-y-4 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-600">
              <ShieldCheck className="w-8 h-8" />
              <h3 className="text-xl font-bold text-slate-950">Dual-Angle Anti-Blindspot Proctoring</h3>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              To guarantee credibility and prevent unmonitored blindspots during online technical assessments, this interview incorporates two synchronized camera angles:
            </p>
            <div className="space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <Video className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 font-semibold">1. Laptop Front Webcam:</strong>
                  <p className="text-xs text-slate-500 mt-0.5">Captures your direct face, eye gaze, and vocal delivery.</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                <Smartphone className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 font-semibold">2. Phone Companion (QR Scan):</strong>
                  <p className="text-xs text-slate-500 mt-0.5">Propped at a 45° angle on your desk, capturing keyboard, hands, and monitor surroundings to eliminate blindspots.</p>
                </div>
              </div>
            </div>
            <div className="pt-2 flex items-center gap-3">
              {!laptopCameraActive ? (
                <button
                  type="button"
                  onClick={startLaptopCamera}
                  disabled={laptopCameraLoading}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 shadow-sm"
                >
                  <Camera className="w-4 h-4" /> {laptopCameraLoading ? 'Starting webcam…' : 'Test Laptop Webcam Now'}
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Webcam Ready
                </span>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Active Interview Workspace */
        <div className="grid xl:grid-cols-12 gap-5 items-start">
          {/* Left Column: 3D Interviewer + Multi-Camera Anti-Blindspot Hub */}
          <div className="xl:col-span-5 space-y-5">
            {/* 3D Interviewer */}
            <TalkingAvatar ref={avatarRef} compact={false} />

            {/* Anti-Blindspot Dual-Camera Proctoring Hub */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3.5">
              {/* Anti-Blindspot Coverage Status Banner */}
              <div
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition-all ${
                  isDualCoverage
                    ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                    : laptopCameraActive || phoneCameraActive
                    ? 'bg-amber-50 text-amber-900 border-amber-200'
                    : 'bg-rose-50 text-rose-900 border-rose-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isDualCoverage ? (
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                  )}
                  <span>
                    {isDualCoverage
                      ? 'Full Dual-Angle Coverage (0 Blindspots)'
                      : laptopCameraActive
                      ? 'Partial Coverage: Front Only (Side Blindspot Risk)'
                      : phoneCameraActive
                      ? 'Partial Coverage: Side Only (Front Camera Off)'
                      : 'Blindspot Alert: Dual Cameras Inactive'}
                  </span>
                </div>
                <span className="text-[10px] uppercase tracking-wider font-bold opacity-80">
                  {isDualCoverage ? 'Secure' : 'Warning'}
                </span>
              </div>

              {/* Split Video Feeds Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                {/* Feed 1: Laptop Front Webcam */}
                <div className="relative aspect-[4/3] rounded-xl bg-slate-950 overflow-hidden border border-slate-700/60 shadow-inner flex items-center justify-center">
                  <video
                    ref={laptopVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`w-full h-full object-cover ${laptopCameraActive ? 'block' : 'hidden'}`}
                  />
                  {!laptopCameraActive && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-3 text-slate-400">
                      <CameraOff className="w-7 h-7 mb-1 text-slate-500" />
                      <p className="text-[11px] font-semibold text-slate-300">Front Camera Off</p>
                      <button
                        type="button"
                        onClick={startLaptopCamera}
                        disabled={laptopCameraLoading}
                        className="mt-2 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-[10px] font-semibold text-white shadow"
                      >
                        {laptopCameraLoading ? 'Starting…' : 'Turn On'}
                      </button>
                    </div>
                  )}
                  {laptopCameraActive && (
                    <>
                      <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Front Angle
                      </div>
                      <button
                        type="button"
                        onClick={stopLaptopCamera}
                        className="absolute bottom-2 right-2 p-1 rounded bg-slate-950/70 hover:bg-slate-900 text-slate-300 hover:text-white text-[10px]"
                        title="Turn off webcam"
                      >
                        <CameraOff className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>

                {/* Feed 2: Phone Side Camera (Companion via QR) */}
                <div className="relative aspect-[4/3] rounded-xl bg-slate-950 overflow-hidden border border-slate-700/60 shadow-inner flex items-center justify-center">
                  {session.latestCompanionFrame ? (
                    <img
                      src={session.latestCompanionFrame}
                      alt="Companion side angle"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-3 text-slate-400">
                      <Smartphone className="w-7 h-7 mb-1 text-slate-500" />
                      <p className="text-[11px] font-semibold text-slate-300">Side Angle Feed</p>
                      <p className="text-[9px] text-slate-500 mt-0.5">Scan QR below to pair phone</p>
                    </div>
                  )}
                  {session.latestCompanionFrame && (
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur text-[10px] font-semibold text-indigo-300 border border-indigo-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" /> Side View (45°)
                    </div>
                  )}
                  {session.latestCompanionFrameAt && (
                    <div className="absolute bottom-2 left-2 right-2 text-center text-[9px] text-slate-400 bg-slate-950/75 rounded py-0.5 backdrop-blur">
                      Live Stream Synced
                    </div>
                  )}
                </div>
              </div>

              {/* Setup Guidance Bar */}
              <p className="text-[11px] text-slate-500 leading-snug">
                Front webcam confirms candidate identity; side phone camera eliminates blindspots by monitoring keyboard, hands, and monitor surroundings.
              </p>
            </div>

            {/* QR Pairing Card */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-indigo-600" />
                  <h3 className="font-semibold text-sm text-slate-900">Phone Side-Angle Pairing</h3>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    session.mobilePaired
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {session.mobilePaired ? 'Phone Paired' : 'Scan to Connect'}
                </span>
              </div>

              <div className="flex justify-center p-2 rounded-xl bg-slate-50 border border-slate-200">
                <QrCode value={pairUrl} size={150} />
              </div>

              <label className="block text-[11px] text-slate-500">
                Phone-accessible base URL (LAN IP for mobile testing):
                <input
                  value={phoneBaseUrl}
                  onChange={(e) => setPhoneBaseUrl(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </label>

              {localhostWarning && (
                <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2 leading-relaxed">
                  Tip: A phone on Wi-Fi cannot access `localhost`. Replace `localhost` with your laptop's local IP (e.g. `http://192.168.x.x:3000`) to open on your phone.
                </p>
              )}

              <button
                type="button"
                onClick={copyPairLink}
                className="w-full py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center justify-center gap-1.5 transition-colors"
              >
                <Copy className="w-3.5 h-3.5" /> Copy pairing link
              </button>
            </div>
          </div>

          {/* Right Column: Question Prompt, Answer Textarea & Live Evidence */}
          <div className="xl:col-span-7 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <p className="text-xs uppercase tracking-wide text-slate-500">Validating Skill</p>
                  <h3 className="text-lg font-semibold text-slate-950">{session.skillFocus}</h3>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-1 rounded-full font-semibold ${
                      session.generationMode === 'gemini'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {session.generationMode === 'gemini' ? `Gemini ${session.model || ''}` : 'Fallback question mode'}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                    Question {Math.min(session.currentQuestionIndex + 1, session.questions.length)} of {session.questions.length}
                  </span>
                </div>
              </div>

              {session.report ? (
                <ReportView report={session.report} />
              ) : currentQuestion ? (
                <>
                  <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-[11px] uppercase tracking-wide font-semibold text-indigo-700">
                        {currentQuestion.difficulty} Question
                      </span>
                      <button
                        type="button"
                        onClick={() => avatarRef.current?.speak(currentQuestion.prompt)}
                        className="text-xs font-semibold text-indigo-700 flex items-center gap-1 hover:text-indigo-900 transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Repeat question
                      </button>
                    </div>
                    <p className="text-base font-medium leading-relaxed text-slate-900">{currentQuestion.prompt}</p>
                  </div>

                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-semibold text-slate-700">Your Technical Response</label>
                      <button
                        type="button"
                        onClick={toggleSpeechRecognition}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                          listening
                            ? 'bg-red-50 text-red-700 border border-red-200 animate-pulse'
                            : 'bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        {listening ? 'Stop voice recording' : 'Dictate with voice'}
                      </button>
                    </div>
                    <textarea
                      value={answer}
                      onChange={(e) => setAnswer(e.target.value)}
                      rows={7}
                      placeholder="Explain your technical reasoning, architectural tradeoffs, and implementation details. You can type or use the voice button."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-500"
                    />
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs text-slate-400">
                        {answer.length} characters
                      </span>
                      <button
                        type="button"
                        onClick={submitAnswer}
                        disabled={busy || !answer.trim()}
                        className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-2 shadow-md transition-all"
                      >
                        <Send className="w-4 h-4" /> {busy ? 'Evaluating evidence…' : 'Submit response'}
                      </button>
                    </div>
                  </div>
                </>
              ) : null}
            </div>

            {/* Latest Evidence Evaluation Feedback */}
            {evaluation && !session.report && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="w-5 h-5 text-emerald-600" />
                    <h3 className="font-semibold text-slate-900">Latest Answer Evaluation</h3>
                  </div>
                  <span className="text-sm font-semibold text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                    {evaluation.score}/100 · {evaluation.evidenceLevel}
                  </span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{evaluation.feedback}</p>
                <div className="grid md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
                    <p className="font-semibold text-emerald-800 mb-1">Validated Evidence Points</p>
                    {evaluation.strengths.length ? (
                      evaluation.strengths.map((s) => (
                        <p key={s} className="text-emerald-700 mt-0.5">✓ {s}</p>
                      ))
                    ) : (
                      <p className="text-emerald-700">No strong validation signal captured.</p>
                    )}
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-100 p-3">
                    <p className="font-semibold text-amber-800 mb-1">Identified Knowledge Gaps</p>
                    {evaluation.gaps.map((g) => (
                      <p key={g} className="text-amber-700 mt-0.5">• {g}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ReportView: React.FC<{ report: InterviewReport }> = ({ report }) => (
  <div className="space-y-4">
    <div className="flex items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="w-5 h-5" />
          <span className="text-sm font-semibold">Interview Evidence Report Generated</span>
        </div>
        <h3 className="text-2xl font-bold text-slate-950 mt-2">{report.skillFocus}</h3>
        <p className="text-sm text-slate-500 mt-1">{report.summary}</p>
      </div>
      <div className="rounded-2xl bg-slate-950 text-white px-5 py-4 text-center min-w-28 shadow">
        <div className="text-3xl font-bold">{report.overallEvidenceScore}</div>
        <div className="text-[10px] uppercase tracking-wide text-slate-400">Evidence score</div>
      </div>
    </div>

    <div className="grid md:grid-cols-2 gap-3">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-xs uppercase tracking-wide font-semibold text-emerald-800">Validated Signals</p>
        <div className="mt-2 space-y-1 text-sm text-emerald-900">
          {report.validatedSignals.length ? (
            report.validatedSignals.map((item) => <p key={item}>✓ {item}</p>)
          ) : (
            <p>No strong validation signal yet.</p>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
        <p className="text-xs uppercase tracking-wide font-semibold text-amber-800">Development / Review Signals</p>
        <div className="mt-2 space-y-1 text-sm text-amber-900">
          {report.developmentSignals.length ? (
            report.developmentSignals.map((item) => <p key={item}>• {item}</p>)
          ) : (
            <p>No major gap captured in this short interview.</p>
          )}
        </div>
      </div>
    </div>

    {/* Dual Camera Anti-Blindspot Integrity Card */}
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex gap-3.5">
      <ShieldCheck className="w-6 h-6 text-indigo-600 shrink-0 mt-0.5" />
      <div className="space-y-1.5 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-900">Session Integrity & Anti-Blindspot Verification</p>
          <span
            className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
              report.integrity.dualCameraActive || (report.integrity.mobileCameraActive && report.integrity.laptopCameraActive)
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {report.integrity.dualCameraActive || (report.integrity.mobileCameraActive && report.integrity.laptopCameraActive)
              ? 'Dual-Angle Verified (0 Blindspots)'
              : 'Partial Monitoring'}
          </span>
        </div>
        <p className="text-xs text-slate-600">{report.integrity.note}</p>
        <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-700">
          <span>
            Front Laptop Webcam: <strong>{report.integrity.laptopCameraActive ? '✓ Active' : 'Off'}</strong>
          </span>
          <span>
            Side Phone Companion: <strong>{report.integrity.mobileCameraActive ? '✓ Active' : 'Not Paired'}</strong>
          </span>
        </div>
      </div>
    </div>

    <p className="text-[11px] text-slate-500 leading-relaxed">{report.decisionSupportNotice}</p>
  </div>
);

