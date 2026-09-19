import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Bot, Volume2, Video, RefreshCw, Smile, Eye } from 'lucide-react';
// @ts-ignore - Local ES module import
import { TalkingHead } from '../lib/talkinghead/talkinghead.mjs';

export interface TalkingAvatarHandle {
  speak: (text: string, mood?: 'neutral' | 'happy' | 'thoughtful') => void;
  stopSpeaking: () => void;
  reactToEvaluation: (score: number) => void;
  setView: (view: 'head' | 'upper') => void;
}

interface TalkingAvatarProps {
  compact?: boolean;
  onAvatarReady?: () => void;
}

const LOCAL_AVATAR_URL = '/avatars/brunette.glb';
const FALLBACK_AVATAR_URL = '/avatars/brunette-t.glb';

export const TalkingAvatar = forwardRef<TalkingAvatarHandle, TalkingAvatarProps>(({ compact = false, onAvatarReady }, ref) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<any>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [speaking, setSpeaking] = useState(false);
  const [currentView, setCurrentView] = useState<'head' | 'upper'>(compact ? 'head' : 'upper');
  const mouthAnimTimerRef = useRef<number | null>(null);

  // Stop mouth animation loop
  const stopMouthAnimation = () => {
    if (mouthAnimTimerRef.current) {
      window.clearInterval(mouthAnimTimerRef.current);
      mouthAnimTimerRef.current = null;
    }
    const head = headRef.current;
    if (head?.morphs) {
      try {
        head.resetLips?.();
      } catch {
        // no-op
      }
    }
  };

  // Natural speech animation loop
  const startMouthAnimation = () => {
    stopMouthAnimation();
    const head = headRef.current;
    if (!head || !head.morphs) return;

    const visemes = ['aa', 'O', 'I', 'E', 'PP', 'SS', 'TH', 'DD', 'kk'];
    let step = 0;

    mouthAnimTimerRef.current = window.setInterval(() => {
      step++;
      const headObj = headRef.current;
      if (!headObj?.morphs) return;

      try {
        // Choose target viseme pattern based on step
        const activeViseme = visemes[step % visemes.length];
        const intensity = 0.25 + 0.65 * Math.abs(Math.sin(step * 0.7));

        headObj.morphs.forEach((mesh: any) => {
          if (!mesh.morphTargetDictionary || !mesh.morphTargetInfluences) return;

          // Animate visemes
          visemes.forEach((v) => {
            const idx = mesh.morphTargetDictionary['viseme_' + v];
            if (idx !== undefined) {
              mesh.morphTargetInfluences[idx] = v === activeViseme ? intensity : 0;
            }
          });

          // Also modulate mouthOpen for realistic motion
          const mouthOpenIdx = mesh.morphTargetDictionary['mouthOpen'];
          if (mouthOpenIdx !== undefined) {
            mesh.morphTargetInfluences[mouthOpenIdx] = intensity * 0.6;
          }
        });

        // Periodic gestures during speech
        if (step % 22 === 0) {
          headObj.speakWithHands?.();
          headObj.makeEyeContact?.(1200);
        }
      } catch {
        // Ignore morph errors if mesh is being reloaded
      }
    }, 85);
  };

  useEffect(() => {
    let cancelled = false;
    let visibilityHandler: (() => void) | null = null;

    async function loadAvatar() {
      const container = containerRef.current;
      if (!container) return;

      setStatus('loading');
      setLoadProgress(15);

      try {
        const head = new TalkingHead(container, {
          lipsyncModules: ['en'],
          cameraView: currentView,
          cameraRotateEnable: false,
          cameraPanEnable: false,
          cameraZoomEnable: false,
          modelFPS: 30,
          lightAmbientIntensity: 2.2,
          lightDirectIntensity: 26,
        });

        headRef.current = head;

        const loadModel = async (url: string) => {
          return head.showAvatar(
            {
              url,
              body: 'F',
              avatarMood: 'neutral',
              lipsyncLang: 'en',
            },
            ((_url: string, ev: any) => {
              if (ev?.lengthComputable && !cancelled) {
                const percent = Math.min(95, Math.round((ev.loaded / ev.total) * 100));
                setLoadProgress(percent);
              }
            }) as any
          );
        };

        try {
          await loadModel(LOCAL_AVATAR_URL);
        } catch (firstErr) {
          console.warn('[TalkingHead] Primary model failed, trying optimized fallback...', firstErr);
          if (cancelled) return;
          await loadModel(FALLBACK_AVATAR_URL);
        }

        if (cancelled) return;
        setLoadProgress(100);
        setStatus('ready');
        onAvatarReady?.();

        visibilityHandler = () => {
          if (!headRef.current) return;
          if (document.visibilityState === 'visible') headRef.current.start?.();
          else headRef.current.stop?.();
        };
        document.addEventListener('visibilitychange', visibilityHandler);
      } catch (error) {
        console.warn('[InterviewAvatar] 3D avatar could not load; using visual fallback.', error);
        if (!cancelled) setStatus('fallback');
      }
    }

    loadAvatar();

    return () => {
      cancelled = true;
      stopMouthAnimation();
      window.speechSynthesis?.cancel();
      if (visibilityHandler) document.removeEventListener('visibilitychange', visibilityHandler);
      try {
        headRef.current?.stop?.();
      } catch {
        // no-op
      }
      headRef.current = null;
    };
  }, []);

  // Sync camera view change
  const setView = (view: 'head' | 'upper') => {
    setCurrentView(view);
    try {
      headRef.current?.setView?.(view);
    } catch {
      // no-op
    }
  };

  useImperativeHandle(ref, () => ({
    speak(text: string, mood: 'neutral' | 'happy' | 'thoughtful' = 'neutral') {
      if (!text || !('speechSynthesis' in window)) return;
      window.speechSynthesis.cancel();
      stopMouthAnimation();

      try {
        if (mood === 'happy') headRef.current?.setMood?.('happy');
        else headRef.current?.setMood?.('neutral');
        headRef.current?.lookAtCamera?.(1000);
        headRef.current?.makeEyeContact?.(1500);
        headRef.current?.speakWithHands?.();
      } catch {
        // no-op
      }

      const cleanText = text.replace(/[*_#`]/g, ' ').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = 'en-US';
      utterance.rate = 1.0;
      utterance.pitch = 1.02;

      utterance.onstart = () => {
        setSpeaking(true);
        startMouthAnimation();
      };

      utterance.onboundary = (event) => {
        if (event.name === 'word') {
          // Occasionally trigger subtle hand / head emphasis on words
          if (Math.random() < 0.2) {
            headRef.current?.speakWithHands?.();
          }
        }
      };

      utterance.onend = () => {
        setSpeaking(false);
        stopMouthAnimation();
        try {
          headRef.current?.setMood?.('neutral');
          headRef.current?.makeEyeContact?.(1000);
        } catch {
          // no-op
        }
      };

      utterance.onerror = () => {
        setSpeaking(false);
        stopMouthAnimation();
      };

      window.speechSynthesis.speak(utterance);
    },

    stopSpeaking() {
      window.speechSynthesis?.cancel();
      stopMouthAnimation();
      setSpeaking(false);
    },

    reactToEvaluation(score: number) {
      const head = headRef.current;
      if (!head) return;

      try {
        if (score >= 80) {
          head.setMood?.('happy');
          head.playGesture?.('thumbup', 3);
          head.makeEyeContact?.(2000);
        } else if (score >= 60) {
          head.setMood?.('happy');
          head.playGesture?.('ok', 2.5);
          head.makeEyeContact?.(1500);
        } else {
          head.setMood?.('neutral');
          head.playGesture?.('shrug', 2.5);
          head.lookAtCamera?.(1200);
        }
      } catch (err) {
        console.warn('[Avatar] Reaction failed', err);
      }
    },

    setView(view: 'head' | 'upper') {
      setView(view);
    },
  }));

  return (
    <div className={`relative overflow-hidden rounded-2xl border border-slate-700/60 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 shadow-lg ${compact ? 'h-52' : 'h-[390px]'}`}>
      {/* 3D Canvas Mount */}
      {status !== 'fallback' && <div ref={containerRef} className="absolute inset-0 w-full h-full" />}

      {/* Fallback Screen (if WebGL/model unavailable) */}
      {status === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center">
          <div className={`rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center shadow-inner ${speaking ? 'animate-pulse scale-105' : ''} ${compact ? 'w-20 h-20' : 'w-32 h-32'} transition-all duration-300`}>
            <Bot className={compact ? 'w-10 h-10 text-indigo-300' : 'w-16 h-16 text-indigo-300'} />
          </div>
          <p className="mt-4 text-sm font-semibold tracking-wide text-slate-100">AI Interviewer</p>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">Audio and evaluation fully operational</p>
        </div>
      )}

      {/* Loading Screen */}
      {status === 'loading' && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm text-white">
          <div className="text-center px-4">
            <div className="w-10 h-10 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin mx-auto mb-3 shadow-md" />
            <p className="text-sm font-medium tracking-wide">Initializing 3D Interviewer...</p>
            <p className="text-xs text-indigo-300/80 mt-1">TalkingHead 3D Avatar Engine</p>
            {loadProgress > 0 && (
              <div className="w-36 h-1.5 bg-slate-800 rounded-full mx-auto mt-3 overflow-hidden border border-slate-700">
                <div className="h-full bg-indigo-500 rounded-full transition-all duration-300" style={{ width: `${loadProgress}%` }} />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Top Overlay Controls */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto z-10">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/70 text-[11px] font-medium text-white border border-white/10 backdrop-blur">
          <span className={`w-2 h-2 rounded-full ${status === 'ready' ? 'bg-emerald-400 animate-pulse' : status === 'loading' ? 'bg-amber-400' : 'bg-slate-400'}`} />
          {status === 'ready' ? '3D Interviewer Active' : status === 'loading' ? 'Loading 3D Engine' : 'Audio Interviewer'}
        </div>

        {status === 'ready' && (
          <div className="flex items-center gap-1 bg-slate-950/70 border border-white/10 rounded-full p-0.5 backdrop-blur">
            <button
              type="button"
              onClick={() => setView('upper')}
              title="Upper body view (with hand gestures)"
              className={`px-2 py-0.5 text-[10px] font-semibold rounded-full transition-colors ${currentView === 'upper' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              Body
            </button>
            <button
              type="button"
              onClick={() => setView('head')}
              title="Close-up head view"
              className={`px-2 py-0.5 text-[10px] font-semibold rounded-full transition-colors ${currentView === 'head' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'}`}
            >
              Head
            </button>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="absolute left-3 bottom-3 right-3 flex items-center justify-between pointer-events-none z-10">
        <div className="flex items-center gap-2">
          {speaking && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-600/90 text-[11px] font-medium text-white backdrop-blur shadow-sm animate-pulse">
              <Volume2 className="w-3.5 h-3.5" /> Speaking Question
            </span>
          )}
          {!speaking && status === 'ready' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/80 text-[11px] font-medium text-slate-300 border border-white/5 backdrop-blur">
              <Eye className="w-3 h-3 text-emerald-400" /> Attentive
            </span>
          )}
        </div>

        {status === 'ready' && (
          <span className="text-[10px] text-slate-400 bg-slate-950/60 px-2 py-0.5 rounded backdrop-blur">
            met4citizen / TalkingHead
          </span>
        )}
      </div>
    </div>
  );
});

TalkingAvatar.displayName = 'TalkingAvatar';

