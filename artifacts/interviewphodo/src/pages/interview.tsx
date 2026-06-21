import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { PhoneOff, AlertTriangle, CheckCircle2, Mic } from "lucide-react";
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

  const wsRef = useRef<WebSocket | null>(null);
  const subtitleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fillerTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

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

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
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
                    <div className={`flex-1 flex flex-col items-center gap-1`}>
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

        {/* Filler alert */}
        <AnimatePresence>
          {fillerAlert && (
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 16 }}
              className="absolute bottom-16 right-4 bg-amber-500/90 backdrop-blur-sm text-white rounded-lg px-3 py-2 text-xs font-medium"
              data-testid="text-filler-alert"
            >
              <AlertTriangle className="w-3 h-3 inline mr-1" />
              {fillerAlert}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
