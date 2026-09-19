import React, { useState, useEffect, useRef } from 'react';
import { QrCode } from '../QrCode';
import { Surface, PillBadge } from '../common/Primitives';
import {
  Camera,
  Smartphone,
  ShieldCheck,
  QrCode as QrIcon,
  Video,
  VideoOff,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Eye,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface InterviewIntegrityPanelProps {
  sessionId: string;
  courseName: string;
  employeeName?: string;
  onIntegrityUpdate?: (status: {
    mobilePaired: boolean;
    mobileCameraActive: boolean;
    laptopCameraActive: boolean;
    dualCameraActive: boolean;
  }) => void;
}

export function InterviewIntegrityPanel({
  sessionId,
  courseName,
  employeeName = 'Candidate',
  onIntegrityUpdate,
}: InterviewIntegrityPanelProps) {
  // Laptop camera state
  const laptopVideoRef = useRef<HTMLVideoElement | null>(null);
  const laptopStreamRef = useRef<MediaStream | null>(null);
  const [laptopCamActive, setLaptopCamActive] = useState(false);
  const [laptopCamError, setLaptopCamError] = useState<string | null>(null);

  // Companion phone state
  const [pairToken, setPairToken] = useState<string>('');
  const [companionUrl, setCompanionUrl] = useState<string>('');
  const [mobilePaired, setMobilePaired] = useState(false);
  const [mobileCamActive, setMobileCamActive] = useState(false);
  const [latestFrame, setLatestFrame] = useState<string | null>(null);
  const [latestFrameTime, setLatestFrameTime] = useState<string | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Initialize or fetch session pairing token
  useEffect(() => {
    let cancelled = false;

    async function initPairingSession() {
      try {
        const netRes = await fetch('/api/network-info').catch(() => null);
        const netData = netRes && netRes.ok ? await netRes.json() : { localIp: window.location.hostname, port: window.location.port || 3001 };

        const res = await fetch('/api/interview/sessions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            employeeId: 'emp-active',
            employeeName,
            courseName,
            skillFocus: courseName,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setPairToken(data.pairToken);
            // Construct mobile URL with local LAN IP
            const baseUrl = data.companionUrl || `http://${netData.localIp}:${netData.port}/?mobileInterview=1&session=${encodeURIComponent(data.sessionId)}&token=${encodeURIComponent(data.pairToken)}`;
            setCompanionUrl(baseUrl);
          }
        }
      } catch (err) {
        console.warn('[IntegrityPanel] Could not initialize pairing session', err);
      }
    }

    initPairingSession();

    return () => {
      cancelled = true;
    };
  }, [sessionId, courseName, employeeName]);

  // Poll backend for phone pairing & companion frame updates
  useEffect(() => {
    if (!sessionId) return;

    const pollTimer = window.setInterval(async () => {
      try {
        const res = await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}`);
        if (res.ok) {
          const data = await res.json();
          setMobilePaired(Boolean(data.mobilePaired));
          setMobileCamActive(Boolean(data.mobileCameraActive));
          if (data.latestCompanionFrame) {
            setLatestFrame(data.latestCompanionFrame);
            setLatestFrameTime(new Date().toLocaleTimeString());
          }

          onIntegrityUpdate?.({
            mobilePaired: Boolean(data.mobilePaired),
            mobileCameraActive: Boolean(data.mobileCameraActive),
            laptopCameraActive: laptopCamActive,
            dualCameraActive: Boolean(data.mobileCameraActive && laptopCamActive),
          });
        }
      } catch {
        // silent polling
      }
    }, 2500);

    return () => {
      window.clearInterval(pollTimer);
    };
  }, [sessionId, laptopCamActive, onIntegrityUpdate]);

  // Toggle laptop camera
  const toggleLaptopCamera = async () => {
    if (laptopCamActive) {
      if (laptopStreamRef.current) {
        laptopStreamRef.current.getTracks().forEach((track) => track.stop());
        laptopStreamRef.current = null;
      }
      setLaptopCamActive(false);
      setLaptopCamError(null);
      try {
        await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}/laptop-camera`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ active: false }),
        });
      } catch {
        // silent
      }
    } else {
      setLaptopCamError(null);
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Webcam media device API is not supported in this browser environment.');
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 320 }, height: { ideal: 240 } },
          audio: false,
        });
        laptopStreamRef.current = stream;
        if (laptopVideoRef.current) {
          laptopVideoRef.current.srcObject = stream;
          laptopVideoRef.current.play().catch(() => {});
        }
        setLaptopCamActive(true);
        try {
          await fetch(`/api/interview/sessions/${encodeURIComponent(sessionId)}/laptop-camera`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ active: true }),
          });
        } catch {
          // silent
        }
      } catch (err: any) {
        console.warn('[IntegrityPanel] Laptop camera access failed:', err);
        setLaptopCamError(err.message || 'Camera permission denied or camera in use.');
        setLaptopCamActive(false);
      }
    }
  };

  // Cleanup stream on unmount
  useEffect(() => {
    return () => {
      if (laptopStreamRef.current) {
        laptopStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const dualActive = laptopCamActive && mobileCamActive;

  return (
    <Surface className="p-4 sm:p-5 space-y-4 border border-zinc-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-zinc-900" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 font-mono">
            Interview Integrity Signals
          </h3>
        </div>
        <button
          type="button"
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="text-zinc-400 hover:text-zinc-700 p-1 rounded transition-colors"
        >
          {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
        </button>
      </div>

      {!isCollapsed && (
        <>
          {/* Signal Status Pill Grid */}
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className={`p-2 rounded-lg border flex items-center justify-between ${
              mobilePaired ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900' : 'border-zinc-200 bg-zinc-50 text-zinc-600'
            }`}>
              <div className="flex items-center gap-1.5 font-medium">
                <Smartphone className="w-3.5 h-3.5" />
                <span>Phone Companion</span>
              </div>
              <span className={`font-mono text-[10px] font-bold ${mobilePaired ? 'text-emerald-700' : 'text-zinc-400'}`}>
                {mobilePaired ? 'PAIRED ✓' : 'STANDBY'}
              </span>
            </div>

            <div className={`p-2 rounded-lg border flex items-center justify-between ${
              laptopCamActive ? 'border-emerald-200 bg-emerald-50/60 text-emerald-900' : 'border-zinc-200 bg-zinc-50 text-zinc-600'
            }`}>
              <div className="flex items-center gap-1.5 font-medium">
                <Camera className="w-3.5 h-3.5" />
                <span>Laptop Cam</span>
              </div>
              <span className={`font-mono text-[10px] font-bold ${laptopCamActive ? 'text-emerald-700' : 'text-zinc-400'}`}>
                {laptopCamActive ? 'ACTIVE ✓' : 'OFF'}
              </span>
            </div>
          </div>

          {/* Dual Camera Signal Banner */}
          {dualActive ? (
            <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-xs text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="space-y-0.5">
                <p className="font-semibold text-[11px]">Dual-Angle Integrity Active</p>
                <p className="text-[10px] text-emerald-700 leading-snug">
                  Laptop frontal camera and phone side proctoring are actively synchronized.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-2.5 rounded-lg bg-zinc-50 border border-zinc-200/80 flex items-center justify-between text-xs text-zinc-600">
              <div className="flex items-center gap-2">
                <Eye className="w-3.5 h-3.5 text-zinc-400" />
                <span className="text-[11px]">Optional multi-angle blindspot signal</span>
              </div>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="text-[10px] font-semibold text-zinc-900 bg-white border border-zinc-200 hover:border-zinc-400 px-2 py-1 rounded transition-colors flex items-center gap-1 cursor-pointer"
              >
                <QrIcon className="w-3 h-3" /> Pair Phone
              </button>
            </div>
          )}

          {/* Video / Snapshot Feeds */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            {/* Laptop Camera Video */}
            <div className="relative rounded-lg overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[4/3] flex items-center justify-center">
              <video
                ref={laptopVideoRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${laptopCamActive ? 'block' : 'hidden'}`}
              />
              {!laptopCamActive && (
                <div className="text-center p-2">
                  <Camera className="w-5 h-5 text-zinc-600 mx-auto mb-1" />
                  <p className="text-[10px] text-zinc-400">Frontal Camera</p>
                </div>
              )}
              <div className="absolute bottom-1 left-1 right-1 flex justify-between items-center px-1">
                <span className="text-[9px] font-mono text-zinc-300 bg-zinc-950/70 px-1.5 py-0.5 rounded">
                  Laptop Front
                </span>
                <button
                  type="button"
                  onClick={toggleLaptopCamera}
                  className="text-[9px] font-semibold text-white bg-zinc-800/90 hover:bg-zinc-700 px-1.5 py-0.5 rounded transition-colors"
                >
                  {laptopCamActive ? 'Stop' : 'Start'}
                </button>
              </div>
            </div>

            {/* Mobile Companion Feed Snapshot */}
            <div className="relative rounded-lg overflow-hidden border border-zinc-200 bg-zinc-950 aspect-[4/3] flex items-center justify-center">
              {latestFrame && mobileCamActive ? (
                <img
                  src={latestFrame}
                  alt="Companion Feed"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-center p-2">
                  <Smartphone className="w-5 h-5 text-zinc-600 mx-auto mb-1" />
                  <p className="text-[10px] text-zinc-400">
                    {mobilePaired ? 'Camera Off' : 'Phone Unpaired'}
                  </p>
                </div>
              )}
              <div className="absolute bottom-1 left-1 right-1 flex justify-between items-center px-1">
                <span className="text-[9px] font-mono text-zinc-300 bg-zinc-950/70 px-1.5 py-0.5 rounded">
                  Desk Angle
                </span>
                {mobilePaired ? (
                  <span className="text-[9px] font-mono text-emerald-400 bg-zinc-950/70 px-1.5 py-0.5 rounded">
                    Synced
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowQrModal(true)}
                    className="text-[9px] font-semibold text-white bg-zinc-800/90 hover:bg-zinc-700 px-1.5 py-0.5 rounded transition-colors"
                  >
                    QR
                  </button>
                )}
              </div>
            </div>
          </div>

          {laptopCamError && (
            <p className="text-[10px] text-rose-600 leading-tight">
              Laptop camera error: {laptopCamError}
            </p>
          )}

          {/* Responsible AI Disclaimer */}
          <p className="text-[10px] text-zinc-400 leading-tight border-t border-zinc-100 pt-2 font-mono">
            Integrity signals provide multi-angle context for human review. Assessment is voluntary and evaluated purely on concept mastery.
          </p>
        </>
      )}

      {/* QR Code Phone Pairing Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowQrModal(false)}
        >
          <div
            className="bg-white rounded-xl shadow-2xl border border-zinc-200 max-w-sm w-full p-6 text-center space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1">
              <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center mx-auto text-zinc-900">
                <QrIcon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Pair Mobile Phone Companion</h3>
              <p className="text-xs text-zinc-500">
                Scan with your phone's camera on the same Wi-Fi network to eliminate desk blindspots.
              </p>
            </div>

            {/* QR Code Container */}
            <div className="flex justify-center py-2">
              <QrCode value={companionUrl || window.location.href} size={180} />
            </div>

            <div className="space-y-2 text-left bg-zinc-50 p-3 rounded-lg border border-zinc-200/60">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-700">
                <Smartphone className="w-3.5 h-3.5 text-zinc-500" />
                <span>Quick Instructions:</span>
              </div>
              <ol className="text-[10px] text-zinc-500 list-decimal pl-4 space-y-1 leading-normal">
                <li>Scan the QR code with your mobile camera.</li>
                <li>Tap "Start Side Camera & Pair" on your phone.</li>
                <li>Prop phone at 45° angle facing your hands/desk.</li>
              </ol>
            </div>

            {/* Direct Link Fallback (for testing in a new browser tab) */}
            {companionUrl && (
              <a
                href={companionUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-indigo-600 hover:text-indigo-800 font-medium"
              >
                <span>Or open companion in new tab</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}

            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Done / Close
            </button>
          </div>
        </div>
      )}
    </Surface>
  );
}
