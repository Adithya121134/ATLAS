import React, { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, Link2, ShieldCheck, Smartphone, TriangleAlert, RefreshCw, Eye, Sparkles } from 'lucide-react';

interface MobileInterviewCompanionProps {
  sessionId: string;
  pairToken: string;
}

export const MobileInterviewCompanion: React.FC<MobileInterviewCompanionProps> = ({ sessionId, pairToken }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [paired, setPaired] = useState(false);
  const [details, setDetails] = useState<{ employeeName?: string; skillFocus?: string; expiresAt?: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [framesSent, setFramesSent] = useState(0);
  const [lastStreamTime, setLastStreamTime] = useState<string | null>(null);

  const isSecureContextAvailable = typeof window !== 'undefined' && (window.isSecureContext || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const startCameraStream = async (mode: 'user' | 'environment') => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          'Mobile browser blocked camera on plain HTTP. Open "chrome://flags/#unsafely-treat-insecure-origin-as-secure", add this URL, and relaunch Chrome, or test in a separate laptop window.'
        );
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      return true;
    } catch (err: any) {
      console.warn('[MobileCompanion] Camera failed:', err);
      setError(err.message || 'Camera access could not be started. Check browser permissions.');
      setCameraActive(false);
      return false;
    }
  };

  const toggleFacingMode = async () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    await startCameraStream(nextMode);
  };

  const pair = async (withCamera: boolean) => {
    setBusy(true);
    setError(null);
    try {
      let active = false;
      if (withCamera) {
        active = await startCameraStream(facingMode);
      }

      const response = await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}/pair`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pairToken, cameraActive: active }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Unable to pair this phone.');
      setPaired(true);
      setDetails(payload);
    } catch (err: any) {
      setError(err.message || 'Unable to pair this phone.');
    } finally {
      setBusy(false);
    }
  };

  // Heartbeat & frame streaming loop
  useEffect(() => {
    if (!paired) return;

    // Heartbeat every 8s
    const heartbeatTimer = window.setInterval(async () => {
      try {
        await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}/heartbeat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pairToken, cameraActive }),
        });
      } catch {
        // silent
      }
    }, 8_000);

    // Frame streaming every 1.5s when camera is active
    const frameTimer = window.setInterval(async () => {
      if (!cameraActive || !videoRef.current) return;
      const video = videoRef.current;
      if (video.readyState < 2) return;

      try {
        let canvas = canvasRef.current;
        if (!canvas) {
          canvas = document.createElement('canvas');
          canvasRef.current = canvas;
        }
        canvas.width = 320;
        canvas.height = 240;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(video, 0, 0, 320, 240);
        const frameData = canvas.toDataURL('image/jpeg', 0.5);

        const res = await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}/frame`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pairToken, frame: frameData }),
        });
        if (res.ok) {
          setFramesSent((prev) => prev + 1);
          setLastStreamTime(new Date().toLocaleTimeString());
        }
      } catch {
        // Drop frames silently if network hiccups
      }
    }, 1500);

    return () => {
      window.clearInterval(heartbeatTimer);
      window.clearInterval(frameTimer);
    };
  }, [paired, cameraActive, pairToken, sessionId]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white px-4 py-6 sm:px-6">
      <div className="max-w-md mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/20 flex items-center justify-center">
              <Smartphone className="w-5 h-5 text-indigo-300" />
            </div>
            <div>
              <h1 className="text-lg font-semibold tracking-tight">Anti-Blindspot Companion</h1>
              <p className="text-xs text-slate-400">Multi-Angle Proctoring Feed</p>
            </div>
          </div>
          {paired && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live
            </span>
          )}
        </div>

        {/* Video Screen */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden shadow-xl">
          <div className="aspect-[4/3] bg-black relative flex items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
            />
            {!cameraActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                <Camera className="w-12 h-12 mb-3 text-slate-500" />
                <p className="text-sm font-medium">Side Camera is Inactive</p>
                <p className="text-xs text-slate-500 mt-1">Enable camera to eliminate workspace blindspots</p>
              </div>
            )}

            {/* Overlays */}
            {cameraActive && (
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-auto">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur text-[11px] font-medium text-emerald-400 border border-emerald-500/20">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Side Angle Active
                </span>
                <button
                  type="button"
                  onClick={toggleFacingMode}
                  className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur text-xs font-medium text-slate-200 hover:text-white border border-white/10 flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Flip ({facingMode === 'environment' ? 'Rear' : 'Front'})
                </button>
              </div>
            )}

            {paired && cameraActive && (
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span className="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded text-slate-300 backdrop-blur">
                  Streaming: {framesSent} frames
                </span>
                {lastStreamTime && (
                  <span className="text-[10px] bg-slate-950/80 px-2 py-0.5 rounded text-emerald-400 backdrop-blur">
                    Synced {lastStreamTime}
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="p-4 space-y-3">
            {details?.employeeName && (
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Candidate</p>
                  <p className="text-sm font-semibold text-white">{details.employeeName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Skill</p>
                  <p className="text-sm font-semibold text-indigo-300">{details.skillFocus}</p>
                </div>
              </div>
            )}

            {/* Placement Recommendation */}
            <div className="rounded-xl bg-indigo-950/40 border border-indigo-500/20 p-3 flex gap-2.5">
              <Eye className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <div className="text-xs text-indigo-200 space-y-0.5">
                <p className="font-semibold text-indigo-100">Anti-Blindspot Setup:</p>
                <p className="text-indigo-300/90 text-[11px] leading-relaxed">
                  Place this phone on your desk at a <strong>45° angle</strong> facing your keyboard, hands, and monitor side to eliminate blindspots.
                </p>
              </div>
            </div>

            {!paired ? (
              <div className="grid gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => pair(true)}
                  disabled={busy}
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
                >
                  <Camera className="w-4 h-4" /> {busy ? 'Connecting…' : 'Start Side Camera & Pair'}
                </button>
                <button
                  type="button"
                  onClick={() => pair(false)}
                  disabled={busy}
                  className="w-full py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-50 text-xs font-medium text-slate-300 flex items-center justify-center gap-2"
                >
                  <Link2 className="w-3.5 h-3.5" /> Pair without camera
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-emerald-300">Companion Connected to Laptop</p>
                    <p className="text-[11px] text-emerald-200/80 leading-relaxed mt-0.5">
                      Your phone is actively streaming to the interview workstation. Keep this browser window open on your desk.
                    </p>
                  </div>
                </div>

                {!cameraActive && (
                  <button
                    type="button"
                    onClick={() => startCameraStream(facingMode)}
                    className="w-full py-2.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 text-xs font-semibold flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Turn on side camera now
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 flex gap-2.5 text-xs text-amber-100">
            <TriangleAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <p className="text-[10px] leading-relaxed text-slate-500 text-center">
          Dual-camera pairing provides additional session-integrity signals to minimize unmonitored blindspots. Results support human review.
        </p>
      </div>
    </div>
  );
};

