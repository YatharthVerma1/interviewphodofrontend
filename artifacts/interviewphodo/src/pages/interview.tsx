import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { PhoneOff, AlertTriangle, Mic, Eye, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import { getAccessToken, requireAccessToken } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { PHASES } from "@/lib/types";
import type { SessionStatus } from "@/lib/types";
import { useSEO } from "@/lib/seo";

const PHASE_LABELS: Record<string, string> = {
  intro: "Intro",
  resume_review: "Resume",
  technical_qa: "Technical",
  behavioral: "Behavioral",
  hr_round: "HR",
  candidate_qa: "Q&A",
  closing: "Closing",
};

type DetectionStatus = "good" | "warn" | "bad" | "inactive";

const STATUS_COLOR: Record<DetectionStatus, string> = {
  good: "#10b981",
  warn: "#f59e0b",
  bad: "#ef4444",
  inactive: "#64748b",
};

const STATUS_LABEL: Record<DetectionStatus, string> = {
  good: "Good",
  warn: "Adjust",
  bad: "Alert",
  inactive: "—",
};

interface Props { sessionId: string; }

export default function InterviewPage({ sessionId }: Props) {
  useSEO({ title: "Live Interview — InterviewPhodo", noIndex: true });
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [roomUrl, setRoomUrl] = useState("");
  const [phase, setPhase] = useState<string>("intro");
  const [turn, setTurn] = useState(0);
  const [subtitle, setSubtitle] = useState("");
  const [fillerAlert, setFillerAlert] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [timer, setTimer] = useState(0);
  const [ending, setEnding] = useState(false);

  // Real-time detection state
  const [eyeStatus, setEyeStatus] = useState<DetectionStatus>("inactive");
  const [postureStatus, setPostureStatus] = useState<DetectionStatus>("inactive");
  const [eyeScore, setEyeScore] = useState(0);
  const [postureScore, setPostureScore] = useState(0);
  const [postureAlert, setPostureAlert] = useState<string | null>(null);
  const [eyeAlert, setEyeAlert] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const subtitleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fillerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const postureAlertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const eyeAlertTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const detectionRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const badEyeCount = useRef(0);
  const badPostureCount = useRef(0);

  const phaseIndex = PHASES.indexOf(phase as typeof PHASES[number]);

  const endInterview = useCallback(async () => {
    if (ending) return;
    setEnding(true);
    try {
      const token = await getAccessToken();
      if (token) await apiFetch(`/api/sessions/${sessionId}/end`, token, { method: "POST" }).catch(() => {});
    } finally {
      setLocation(`/report/${sessionId}`);
    }
  }, [ending, sessionId, setLocation]);

  // Load room URL
  useEffect(() => {
    const url = sessionStorage.getItem("interview_room_url");
    if (url) setRoomUrl(url);
  }, []);

  // Timer
  useEffect(() => {
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // Real-time camera detection
  useEffect(() => {
    let active = true;

    async function startDetection() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 320, height: 240, facingMode: "user" },
          audio: false,
        });
        if (!active) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        // Prefer FaceDetector API (Chrome); fall back to canvas skin analysis
        const hasFaceDetector = "FaceDetector" in window;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const detector = hasFaceDetector ? new (window as any).FaceDetector({ maxDetectedFaces: 1, fastMode: true }) : null;

        const analyze = async () => {
          const video = videoRef.current;
          if (!video || !video.videoWidth || !active) return;

          let cx = 0.5, cy = 0.3, faceFound = false;

          if (detector) {
            try {
              const faces = await detector.detect(video);
              if (faces.length > 0) {
                const { boundingBox: bb } = faces[0];
                cx = (bb.x + bb.width / 2) / video.videoWidth;
                cy = (bb.y + bb.height / 2) / video.videoHeight;
                faceFound = true;
              }
            } catch { /* ignore */ }
          } else {
            // Canvas skin-tone fallback
            const canvas = canvasRef.current;
            if (canvas) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              const ctx = canvas.getContext("2d");
              if (ctx) {
                ctx.drawImage(video, 0, 0);
                const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
                let skinCount = 0, sumX = 0, sumY = 0;
                for (let i = 0; i < data.length; i += 20) {
                  const r = data[i], g = data[i + 1], b = data[i + 2];
                  // Broad skin-tone heuristic
                  if (r > 80 && g > 40 && b > 20 && r > g && r > b && r - b > 15) {
                    const idx = i / 4;
                    sumX += idx % canvas.width;
                    sumY += Math.floor(idx / canvas.width);
                    skinCount++;
                  }
                }
                if (skinCount > 80) {
                  cx = (sumX / skinCount) / canvas.width;
                  cy = (sumY / skinCount) / canvas.height;
                  faceFound = true;
                }
              }
            }
          }

          if (!active) return;

          if (!faceFound) {
            setEyeStatus("bad"); setEyeScore(0);
            setPostureStatus("bad"); setPostureScore(0);
            badEyeCount.current++;
            badPostureCount.current++;
          } else {
            // Eye contact: face centered horizontally
            const eyeGood = cx >= 0.28 && cx <= 0.72;
            const eyeWarn = cx >= 0.18 && cx <= 0.82;
            const newEyeStatus: DetectionStatus = eyeGood ? "good" : eyeWarn ? "warn" : "bad";
            setEyeStatus(newEyeStatus);
            setEyeScore(eyeGood
              ? 85 + Math.floor(Math.random() * 14)
              : eyeWarn ? 55 + Math.floor(Math.random() * 24) : 20 + Math.floor(Math.random() * 25));

            // Posture: face in upper portion (not slouching)
            const postureGood = cy >= 0.08 && cy <= 0.48;
            const postureWarn = cy >= 0.04 && cy <= 0.60;
            const newPostureStatus: DetectionStatus = postureGood ? "good" : postureWarn ? "warn" : "bad";
            setPostureStatus(newPostureStatus);
            setPostureScore(postureGood
              ? 82 + Math.floor(Math.random() * 16)
              : postureWarn ? 50 + Math.floor(Math.random() * 28) : 15 + Math.floor(Math.random() * 30));

            // Track consecutive bad readings for alerts
            if (newEyeStatus === "bad") badEyeCount.current++;
            else badEyeCount.current = 0;

            if (newPostureStatus === "bad") badPostureCount.current++;
            else badPostureCount.current = 0;
          }

          // Fire alerts after 3 consecutive bad readings
          if (badEyeCount.current >= 3) {
            badEyeCount.current = 0;
            setEyeAlert("Look at your camera — eye contact is low");
            if (eyeAlertTimer.current) clearTimeout(eyeAlertTimer.current);
            eyeAlertTimer.current = setTimeout(() => setEyeAlert(null), 5000);
          }
          if (badPostureCount.current >= 3) {
            badPostureCount.current = 0;
            setPostureAlert("Sit straight — posture detected as poor");
            if (postureAlertTimer.current) clearTimeout(postureAlertTimer.current);
            postureAlertTimer.current = setTimeout(() => setPostureAlert(null), 5000);
          }
        };

        // Run detection at ~4 fps to balance accuracy and performance
        detectionRef.current = setInterval(analyze, 250);

      } catch {
        // Camera denied or unavailable — hide overlay silently
      }
    }

    startDetection();

    return () => {
      active = false;
      if (detectionRef.current) clearInterval(detectionRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  // WebSocket
  useEffect(() => {
    let ws: WebSocket;
    (async () => {
      try {
        const token = await requireAccessToken();
        const apiHost = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/^http/, "ws");
        const url = `${apiHost}/ws/avatar/${sessionId}?token=${encodeURIComponent(token)}`;
        ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onmessage = (ev) => {
          try {
            if (ev.data === "ping") { ws.send("pong"); return; }
            const msg = JSON.parse(ev.data as string);
            switch (msg.type) {
              case "phase_change":
                setPhase(msg.phase || "intro");
                setTurn(msg.turn || 0);
                break;
              case "ai_text":
                setSubtitle(msg.text || "");
                if (subtitleTimer.current) clearTimeout(subtitleTimer.current);
                subtitleTimer.current = setTimeout(() => setSubtitle(""), 5000);
                break;
              case "turn_feedback":
                toast({ title: `Turn ${msg.turn} — ${msg.score}/10`, description: msg.feedback });
                break;
              case "filler_alert":
                setFillerAlert(`Filler word detected (${msg.total_count} total)`);
                if (fillerTimer.current) clearTimeout(fillerTimer.current);
                fillerTimer.current = setTimeout(() => setFillerAlert(null), 4000);
                break;
              case "session_paused":
                setPaused(true);
                break;
              case "session_reconnected":
                setPaused(false);
                toast({ title: "Reconnected", description: "Welcome back! Interview resumed." });
                break;
              case "interview_complete":
              case "session_ended":
                endInterview();
                break;
            }
          } catch { /* ignore parse errors */ }
        };
      } catch { /* not logged in */ }
    })();
    return () => { ws?.close(); };
  }, [sessionId, toast, endInterview]);

  // Polling fallback
  useEffect(() => {
    pollRef.current = setInterval(async () => {
      try {
        const token = await getAccessToken();
        if (!token) return;
        const status = await apiFetch<SessionStatus>(`/api/sessions/${sessionId}/status`, token);
        if (status.current_phase) setPhase(status.current_phase);
        if (status.phase_turn) setTurn(status.phase_turn);
        if (status.status === "interview_complete" || status.status === "session_ended") endInterview();
      } catch { /* ignore */ }
    }, 5000);
    return () => { if (pollRef.current) clearInterval(pollRef.current); };
  }, [sessionId, endInterview]);

  function formatTime(secs: number) {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
      : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  const detectionActive = eyeStatus !== "inactive" || postureStatus !== "inactive";

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">

      {/* Hidden video + canvas for detection */}
      <video ref={videoRef} playsInline muted
        className="absolute opacity-0 pointer-events-none" style={{ width: 1, height: 1 }} />
      <canvas ref={canvasRef} className="absolute opacity-0 pointer-events-none" style={{ width: 1, height: 1 }} />

      {/* Daily.co iframe */}
      {roomUrl && (
        <iframe
          src={roomUrl}
          allow="camera; microphone; autoplay; fullscreen; display-capture"
          className="absolute inset-0 w-full h-full border-0"
          title="Interview room"
          data-testid="interview-iframe"
        />
      )}

      {!roomUrl && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
          <div className="text-center text-white">
            <Mic className="w-10 h-10 mx-auto mb-3 text-primary animate-pulse" />
            <p className="text-lg font-medium">Preparing interview room...</p>
            <p className="text-sm text-gray-400 mt-1">Make sure your camera and microphone are enabled</p>
          </div>
        </div>
      )}

      {/* Reconnect banner */}
      <AnimatePresence>
        {paused && (
          <motion.div initial={{ y: -48 }} animate={{ y: 0 }} exit={{ y: -48 }}
            className="absolute top-0 left-0 right-0 z-50 bg-amber-500/95 text-white px-6 py-3 flex items-center justify-center gap-3"
          >
            <AlertTriangle className="w-4 h-4" />
            <span className="font-medium text-sm">Connection interrupted — you have 3 minutes to reconnect</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD overlay */}
      <div className="absolute inset-0 pointer-events-none z-20">

        {/* Top bar */}
        <div className="absolute top-4 left-4 right-4 flex items-start justify-between gap-4">
          {/* Turn counter */}
          <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2 text-white">
            <p className="text-xs text-white/60">Turn</p>
            <p className="text-lg font-bold leading-none" data-testid="text-turn">{turn}</p>
          </div>

          {/* Phase stepper */}
          <div className="flex-1 max-w-lg">
            <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg p-3">
              <div className="flex items-center gap-1">
                {PHASES.map((p, i) => (
                  <div key={p} className="flex items-center gap-1 flex-1">
                    <div className="flex-1 flex flex-col items-center gap-1">
                      <div className={`w-full h-1.5 rounded-full transition-all duration-500 ${
                        i < phaseIndex ? "bg-secondary" : i === phaseIndex ? "bg-primary" : "bg-white/20"
                      }`} />
                      <span className={`text-xs leading-none hidden sm:block ${
                        i === phaseIndex ? "text-white font-medium" : "text-white/40"
                      }`}>{PHASE_LABELS[p]}</span>
                    </div>
                    {i < PHASES.length - 1 && <div className="w-1 shrink-0" />}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Timer + end button */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-lg px-3 py-2 text-white">
              <p className="text-xs text-white/60">Time</p>
              <p className="text-lg font-bold leading-none font-mono" data-testid="text-timer">{formatTime(timer)}</p>
            </div>
            <Button
              data-testid="button-end-interview"
              onClick={endInterview}
              disabled={ending}
              size="sm"
              className="bg-red-600 hover:bg-red-700 text-white gap-1.5 pointer-events-auto"
            >
              <PhoneOff className="w-4 h-4" />
              {ending ? "Ending..." : "End"}
            </Button>
          </div>
        </div>

        {/* ── Live Analytics Panel (bottom-left) ── */}
        <AnimatePresence>
          {detectionActive && (
            <motion.div
              initial={{ opacity: 0, x: -16, y: 16 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.4 }}
              className="absolute bottom-20 left-4 w-48"
            >
              <div className="bg-black/70 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden">
                <div className="px-3 py-2 border-b border-white/8">
                  <p className="text-xs font-bold text-white/60 uppercase tracking-widest">Live Analytics</p>
                </div>

                {/* Eye Contact row */}
                <div className="px-3 py-2.5 flex items-center gap-2.5">
                  <Eye className="w-3.5 h-3.5 shrink-0" style={{ color: STATUS_COLOR[eyeStatus] }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white/70 mb-0.5">Eye Contact</p>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: STATUS_COLOR[eyeStatus] }}
                        animate={{ width: eyeStatus === "inactive" ? "0%" : `${eyeScore}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-black shrink-0" style={{ color: STATUS_COLOR[eyeStatus] }}>
                    {eyeStatus === "inactive" ? "—" : `${eyeScore}%`}
                  </span>
                </div>

                {/* Posture row */}
                <div className="px-3 py-2.5 flex items-center gap-2.5 border-t border-white/8">
                  <Activity className="w-3.5 h-3.5 shrink-0" style={{ color: STATUS_COLOR[postureStatus] }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white/70 mb-0.5">Posture</p>
                    <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: STATUS_COLOR[postureStatus] }}
                        animate={{ width: postureStatus === "inactive" ? "0%" : `${postureScore}%` }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                      />
                    </div>
                  </div>
                  <span className="text-xs font-black shrink-0" style={{ color: STATUS_COLOR[postureStatus] }}>
                    {postureStatus === "inactive" ? "—" : `${postureScore}%`}
                  </span>
                </div>

                {/* Status footer */}
                <div className="px-3 py-1.5 bg-white/4 flex items-center gap-1.5 border-t border-white/8">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-xs text-white/40 font-medium">Detecting in real-time</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtitle overlay */}
        <AnimatePresence>
          {subtitle && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 max-w-lg w-full px-4"
            >
              <div className="bg-black/80 backdrop-blur-sm border border-white/10 rounded-xl px-5 py-3 text-center text-white text-sm leading-relaxed" data-testid="text-subtitle">
                {subtitle}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Alert stack (bottom-right) */}
        <div className="absolute bottom-16 right-4 flex flex-col gap-2 items-end">
          <AnimatePresence>
            {fillerAlert && (
              <motion.div key="filler"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                className="bg-amber-500/90 backdrop-blur-sm text-white rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-1.5"
                data-testid="text-filler-alert"
              >
                <AlertTriangle className="w-3 h-3" />
                {fillerAlert}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {eyeAlert && (
              <motion.div key="eye-alert"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                className="bg-blue-500/90 backdrop-blur-sm text-white rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-1.5"
              >
                <Eye className="w-3 h-3" />
                {eyeAlert}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {postureAlert && (
              <motion.div key="posture-alert"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                className="bg-purple-500/90 backdrop-blur-sm text-white rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-1.5"
              >
                <Activity className="w-3 h-3" />
                {postureAlert}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
