import React, { useState, useEffect, useRef } from 'react';
import { useValidation } from '../../context/ValidationContext';
import { useEmployee } from '../../context/EmployeeContext';
import { LiveEvidencePanel } from './LiveEvidencePanel';
import { DecisionTracePanel } from './DecisionTracePanel';
import { InterviewIntegrityPanel } from './InterviewIntegrityPanel';
import { ValidationReportView } from './ValidationReportView';
import { TalkingAvatar, TalkingAvatarHandle } from '../TalkingAvatar';
import { Surface, PillBadge } from '../common/Primitives';
import {
  ShieldCheck,
  LogOut,
  ArrowRight,
  Loader2,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Sparkles,
  Bot,
} from 'lucide-react';

export function InterviewRoomView() {
  const {
    activeSession,
    startInterview,
    submitAnswer,
    skipQuestion,
    endInterviewEarly,
    isProcessing,
  } = useValidation();

  const { profile, navigate } = useEmployee();
  const [answerText, setAnswerText] = useState('');

  // 3D Avatar & Speech
  const avatarRef = useRef<TalkingAvatarHandle | null>(null);
  const [isSpeakingQuestion, setIsSpeakingQuestion] = useState(false);
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(true);

  // Voice recognition (Speech-to-Text)
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const recognitionRef = useRef<any>(null);

  const currentQuestion = activeSession?.questionsAsked[activeSession.questionsAsked.length - 1];
  const currentQNum = currentQuestion ? currentQuestion.questionNumber : 1;
  const totalPlanned = activeSession?.interviewPlan.totalPlannedQuestions || 5;

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript) {
          setAnswerText((prev) => {
            const separator = prev && !prev.endsWith(' ') ? ' ' : '';
            return prev + separator + transcript;
          });
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('[SpeechRecognition] Error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('[SpeechRecognition] Init failed:', err);
      setSpeechSupported(false);
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  // Speak question when current question changes
  useEffect(() => {
    if (!currentQuestion || !autoSpeakEnabled) return;

    const timer = setTimeout(() => {
      if (avatarRef.current && currentQuestion.text) {
        avatarRef.current.speak(currentQuestion.text, 'thoughtful');
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      avatarRef.current?.stopSpeaking();
    };
  }, [currentQuestion?.id, autoSpeakEnabled]);

  // Handle Speech Toggle
  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn('[SpeechRecognition] Start error:', err);
      }
    }
  };

  // Replay question audio
  const handleReplayQuestion = () => {
    if (avatarRef.current && currentQuestion?.text) {
      avatarRef.current.speak(currentQuestion.text, 'thoughtful');
    }
  };

  if (!activeSession) {
    const defaultCourses = profile.learning && profile.learning.length > 0
      ? profile.learning
      : [
          {
            id: 'ml-eng-course',
            courseName: 'Machine Learning Engineering',
            provider: 'DeepLearning.AI / Stanford Online',
            topicsCovered: ['Supervised Learning & Overfitting', 'Model Evaluation & Cross-Validation', 'Neural Network Architectures'],
            completionDate: '2024-01',
          },
          {
            id: 'java-fund-course',
            courseName: 'Java Fundamentals & OOP',
            provider: 'Oracle University',
            topicsCovered: ['Object-Oriented Design', 'Collections Framework', 'Concurrency'],
            completionDate: '2023-11',
          },
        ];

    return (
      <div className="max-w-2xl mx-auto my-8 space-y-6">
        <Surface className="p-6 sm:p-8 text-center space-y-5 border border-zinc-200">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-200/60 flex items-center justify-center mx-auto text-indigo-600 shadow-sm">
            <Bot className="w-6 h-6" />
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-bold text-zinc-900">3D AI Skill Validation Interview</h2>
            <p className="text-xs text-zinc-500 max-w-md mx-auto leading-relaxed">
              Experience course-grounded adaptive questioning with our 3D TalkingHead AI Interviewer, browser voice-to-text, and phone companion proctoring.
            </p>
          </div>

          <div className="pt-2 text-left space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 font-mono block">
              Quick Launch a Track
            </span>
            <div className="grid gap-2 sm:grid-cols-2">
              {defaultCourses.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={async () => {
                    await startInterview(c, {
                      mode: 'adaptive',
                      length: 'quick',
                      preferredDifficulty: 'mixed',
                    });
                  }}
                  className="p-3.5 rounded-xl border border-zinc-200 hover:border-zinc-900 bg-white hover:bg-zinc-50 text-left transition-all group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-zinc-400 font-semibold">{c.provider}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-300 group-hover:text-zinc-900 transition-colors" />
                  </div>
                  <h3 className="text-xs font-bold text-zinc-900 mt-1">{c.courseName}</h3>
                  <p className="text-[10px] text-zinc-500 mt-1 truncate">
                    {c.topicsCovered?.join(' · ') || 'Core Syllabus'}
                  </p>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
            <span className="text-zinc-400 text-[11px]">Or explore all learning catalog tracks:</span>
            <button
              onClick={() => navigate('/employee/validation')}
              className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Browse Validation Lab
            </button>
          </div>
        </Surface>
      </div>
    );
  }

  if (activeSession.status === 'completed') {
    return <ValidationReportView />;
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!answerText.trim() || isProcessing) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    avatarRef.current?.stopSpeaking();
    const textToSubmit = answerText;
    setAnswerText('');
    await submitAnswer(textToSubmit);
  };

  return (
    <div id="interview-room-container" className="space-y-6 pb-20">
      {/* Top Meta Navigation Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200/80">
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-bold text-zinc-900 uppercase font-mono tracking-wider">
            {activeSession.courseName}
          </span>
          <span className="text-zinc-300">&bull;</span>
          <span className="text-xs text-zinc-500">
            Course-grounded adaptive assessment
          </span>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-zinc-500">
            Question {currentQNum < 10 ? `0${currentQNum}` : currentQNum} of {totalPlanned}
          </span>
          <button
            onClick={endInterviewEarly}
            disabled={isProcessing}
            className="inline-flex items-center gap-1 text-xs text-zinc-500 hover:text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
            title="Conclude early and compute validated evidence"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>End Session</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Flagship Assessment Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT / MAIN COLUMN (7 cols): 3D AI Interviewer, Question & Large Answer */}
        <div className="lg:col-span-7 space-y-6">
          {/* 3D AI Interviewer Canvas Container */}
          <div className="relative">
            <TalkingAvatar ref={avatarRef} compact={false} />

            {/* Avatar Audio Quick Controls Bar */}
            <div className="mt-2 flex items-center justify-between text-xs text-zinc-500 px-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReplayQuestion}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-700 hover:text-zinc-950 bg-zinc-100 hover:bg-zinc-200/70 px-2.5 py-1 rounded-md transition-colors"
                >
                  <RotateCcw className="w-3 h-3" /> Replay Question
                </button>
                <button
                  type="button"
                  onClick={() => setAutoSpeakEnabled(!autoSpeakEnabled)}
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-md transition-colors ${
                    autoSpeakEnabled
                      ? 'text-indigo-700 bg-indigo-50 border border-indigo-200/50'
                      : 'text-zinc-500 bg-zinc-100'
                  }`}
                >
                  {autoSpeakEnabled ? <Volume2 className="w-3 h-3" /> : <VolumeX className="w-3 h-3" />}
                  {autoSpeakEnabled ? 'Auto-Voice On' : 'Muted'}
                </button>
              </div>

              <span className="text-[11px] text-zinc-400 font-mono">
                Grounded in syllabus concepts
              </span>
            </div>
          </div>

          {currentQuestion && (
            <Surface className="p-6 sm:p-7 space-y-5">
              {/* Concept & Question Text */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-semibold text-zinc-900 bg-zinc-100 px-2 py-0.5 rounded font-mono">
                    {currentQuestion.topicName}
                  </span>
                  {currentQuestion.conceptName && (
                    <span className="text-xs text-zinc-400 font-mono">
                      &rarr; {currentQuestion.conceptName}
                    </span>
                  )}
                  {currentQuestion.isFollowUp && (
                    <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded font-mono">
                      Adaptive Branch
                    </span>
                  )}
                </div>

                <div className="text-xs uppercase font-bold text-zinc-400 font-mono tracking-wider">
                  Question {currentQNum < 10 ? `0${currentQNum}` : currentQNum}
                </div>

                <h2
                  id="interview-question-text"
                  className="text-base sm:text-lg font-bold text-zinc-900 leading-relaxed pt-1"
                >
                  "{currentQuestion.text}"
                </h2>
              </div>

              {/* Large Answer Field with Voice / Text integration */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor="answer-input" className="block text-xs font-semibold text-zinc-700">
                      Your Response
                    </label>

                    {/* Speech-to-Text Controls */}
                    {speechSupported && (
                      <button
                        type="button"
                        onClick={toggleListening}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          isListening
                            ? 'bg-rose-600 text-white animate-pulse shadow-xs'
                            : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                        }`}
                      >
                        {isListening ? (
                          <>
                            <Mic className="w-3 h-3" />
                            <span>Listening... (Click to stop)</span>
                          </>
                        ) : (
                          <>
                            <Mic className="w-3 h-3 text-zinc-500" />
                            <span>Speak Answer (Voice)</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <textarea
                    id="answer-input"
                    rows={6}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Provide your technical explanation, architectural reasoning, and practical trade-offs (type or speak)..."
                    disabled={isProcessing}
                    className="w-full p-3.5 text-xs rounded-lg border border-zinc-200 bg-white placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 leading-relaxed font-sans"
                  />
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={skipQuestion}
                    disabled={isProcessing}
                    className="text-xs font-medium text-zinc-500 hover:text-zinc-800 disabled:opacity-50 cursor-pointer"
                  >
                    Skip to next syllabus concept
                  </button>

                  <button
                    type="submit"
                    id="btn-submit-answer"
                    disabled={!answerText.trim() || isProcessing}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Evaluating Response...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit answer</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Boundary Governance Assurance */}
              <div className="flex items-center gap-2 text-[11px] text-zinc-400 pt-2 border-t border-zinc-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Scope verification: {currentQuestion.boundaryJustification}</span>
              </div>
            </Surface>
          )}
        </div>

        {/* RIGHT COLUMN (5 cols): Integrity Signals + Live Evidence Map + AI Decision Trace */}
        <div className="lg:col-span-5 space-y-5">
          <InterviewIntegrityPanel
            sessionId={activeSession.sessionId}
            courseName={activeSession.courseName}
            employeeName={profile?.basicInfo?.fullName || 'Candidate'}
          />
          <LiveEvidencePanel />
          <DecisionTracePanel />
        </div>
      </div>
    </div>
  );
}
