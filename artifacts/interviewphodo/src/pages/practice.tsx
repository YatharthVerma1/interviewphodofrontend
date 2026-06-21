import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase, Code2, Users, UserCheck, Layers, GraduationCap,
  ChevronRight, AlertCircle, Zap, CheckCircle2
} from "lucide-react";
import { useSEO } from "@/lib/seo";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { apiFetch, ApiError } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { COMPANIES, COMPANY_LABELS, ROUND_TYPES, DIFFICULTIES } from "@/lib/types";
import type { SessionStartResponse } from "@/lib/types";

const ROUND_ICONS: Record<string, typeof Briefcase> = {
  coaching: GraduationCap, technical: Code2, managerial: UserCheck,
  hr: Users, multi_persona: Layers, full: Briefcase,
};

const ROUND_DESCRIPTIONS: Record<string, string> = {
  coaching: "Beginner-friendly walkthrough — perfect for first-timers.",
  technical: "DSA, system thinking, problem-solving under pressure.",
  managerial: "Leadership, cross-team scenarios, decision-making.",
  hr: "Behavioral, culture fit, career goals, STAR stories.",
  multi_persona: "Panel simulation — multiple interviewer styles.",
  full: "Complete end-to-end mock — all phases, 25–30 min.",
};

const COMPANY_COLORS: Record<string, [string, string]> = {
  tcs: ["#1e40af", "#3b82f6"], infosys: ["#065f46", "#10b981"],
  wipro: ["#7c3aed", "#a78bfa"], hcl: ["#0c4a6e", "#0ea5e9"],
  accenture: ["#3730a3", "#818cf8"], cognizant: ["#1e3a8a", "#60a5fa"],
  techm: ["#0f766e", "#2dd4bf"], zoho: ["#9f1239", "#fb7185"],
};

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.25 } } };

export default function PracticePage() {
  useSEO({ title: "Start a Mock Interview — InterviewPhodo", noIndex: true });
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [company, setCompany] = useState("");
  const [roundType, setRoundType] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [loading, setLoading] = useState(false);
  const [noCredits, setNoCredits] = useState(false);

  const canStart = company && roundType;

  async function handleStart() {
    if (!canStart) return;
    setLoading(true);
    setNoCredits(false);
    try {
      const token = await getAccessToken();
      const body: Record<string, string> = { company, round_type: roundType };
      if (difficulty) body.difficulty = difficulty;
      const res = await apiFetch<SessionStartResponse>("/api/sessions/start", token!, {
        method: "POST", body: JSON.stringify(body),
      });
      sessionStorage.setItem("interview_room_url", res.room_url);
      sessionStorage.setItem("interview_company", res.company);
      sessionStorage.setItem("interview_round_type", res.round_type);
      setLocation(`/interview/${res.session_id}`);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 402) setNoCredits(true);
        else if (err.status === 503) toast({ title: "Service unavailable", description: "AI service is temporarily down.", variant: "destructive" });
        else toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    } finally {
      setLoading(false);
    }
  }

  const selectedRound = ROUND_TYPES.find(r => r.value === roundType);

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Mock Interview</p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">Configure Your Session</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Pick a company and round type to begin</p>
        </motion.div>

        {/* No credits warning */}
        <AnimatePresence>
          {noCredits && (
            <motion.div initial={{ opacity: 0, y: -8, height: 0 }} animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }} className="mb-6">
              <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 rounded-2xl">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                <div>
                  <p className="font-bold text-red-700 dark:text-red-400 text-sm">No credits remaining</p>
                  <p className="text-xs text-red-600/70 dark:text-red-400/60 mt-0.5">You've used all interview credits. Contact support to upgrade.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: selector */}
          <div className="lg:col-span-2 space-y-8">

            {/* Company */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h2 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
                Target Company
              </h2>
              <motion.div variants={stagger} initial="hidden" animate="show"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {COMPANIES.map((c) => {
                  const [from, to] = COMPANY_COLORS[c] || ["#1e3a8a", "#3b82f6"];
                  const isSelected = company === c;
                  return (
                    <motion.button key={c} variants={item}
                      onClick={() => setCompany(c)}
                      whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}
                      className={`relative px-3 py-3 rounded-2xl border-2 text-sm font-bold transition-all duration-200 overflow-hidden ${
                        isSelected
                          ? "border-transparent text-white shadow-lg"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm"
                      }`}
                      style={isSelected ? { background: `linear-gradient(135deg,${from},${to})` } : {}}
                    >
                      {isSelected && (
                        <div className="absolute top-1.5 right-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-white/80" />
                        </div>
                      )}
                      {COMPANY_LABELS[c]}
                    </motion.button>
                  );
                })}
              </motion.div>
            </motion.section>

            {/* Round type */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
                Round Type
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {ROUND_TYPES.map((r) => {
                  const Icon = ROUND_ICONS[r.value];
                  const isSelected = roundType === r.value;
                  return (
                    <motion.button key={r.value} onClick={() => setRoundType(r.value)}
                      whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}
                      className={`flex items-start gap-3.5 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                        isSelected
                          ? "border-blue-400 bg-blue-50 dark:bg-blue-950/40 dark:border-blue-600 shadow-md"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-sm"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? "shadow-sm"
                          : "bg-slate-100 dark:bg-slate-700"
                      }`}
                        style={isSelected ? { background: "linear-gradient(135deg,#2563eb,#0891b2)" } : {}}
                      >
                        <Icon className={`w-5 h-5 ${isSelected ? "text-white" : "text-slate-500 dark:text-slate-400"}`} />
                      </div>
                      <div className="min-w-0">
                        <p className={`font-bold text-sm mb-0.5 ${isSelected ? "text-blue-700 dark:text-blue-300" : "text-slate-800 dark:text-slate-200"}`}>
                          {r.label}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                          {ROUND_DESCRIPTIONS[r.value]}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.section>

            {/* Difficulty */}
            <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h2 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-4">
                Difficulty <span className="text-slate-400 dark:text-slate-500 normal-case font-normal">(optional)</span>
              </h2>
              <div className="flex gap-2 flex-wrap">
                {(["", ...DIFFICULTIES] as const).map((d) => {
                  const isSelected = difficulty === d;
                  const labels: Record<string, string> = { "": "Auto", easy: "Easy", medium: "Medium", hard: "Hard" };
                  const colors: Record<string, string> = { "": "#64748b", easy: "#10b981", medium: "#f59e0b", hard: "#ef4444" };
                  return (
                    <button key={d} onClick={() => setDifficulty(d)}
                      className={`px-5 py-2.5 rounded-xl border-2 text-sm font-bold transition-all duration-200 capitalize ${
                        isSelected
                          ? "border-transparent text-white shadow-md"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                      }`}
                      style={isSelected ? { background: colors[d] } : {}}
                    >
                      {labels[d] || d}
                    </button>
                  );
                })}
              </div>
            </motion.section>
          </div>

          {/* Right: summary + start */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
            className="space-y-4">

            {/* Selection summary */}
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white mb-4">Your Selection</h3>
              <div className="space-y-3">
                {[
                  { label: "Company", value: company ? COMPANY_LABELS[company] : null },
                  { label: "Round", value: selectedRound?.label || null },
                  { label: "Difficulty", value: difficulty || "Auto" },
                ].map(({ label, value }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</span>
                    {value ? (
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                        {value}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-300 dark:text-slate-600">Not selected</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Round info */}
            <AnimatePresence>
              {selectedRound && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="bg-teal-50 dark:bg-teal-950/40 border border-teal-100 dark:border-teal-800/40 rounded-2xl p-4">
                  <p className="text-xs font-black text-teal-700 dark:text-teal-400 mb-1.5">{selectedRound.label}</p>
                  <p className="text-xs text-teal-600/80 dark:text-teal-400/70 leading-relaxed">{ROUND_DESCRIPTIONS[roundType]}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Note */}
            <div className="bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700/40 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Credit charged when you join the video room, not on start. Interview runs 25–30 min. 3-min reconnect window if disconnected.
              </p>
            </div>

            {/* Start button */}
            <motion.div animate={canStart ? { scale: [1, 1.015, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}>
              <button onClick={handleStart} disabled={!canStart || loading}
                className={`w-full flex items-center justify-center gap-2.5 py-4 rounded-2xl text-white font-black text-sm transition-all duration-200 ${
                  canStart ? "hover:shadow-xl active:scale-[0.98] shadow-lg" : "opacity-40 cursor-not-allowed"
                }`}
                style={{ background: canStart ? "linear-gradient(135deg,#2563eb,#0891b2,#10b981)" : "#94a3b8" }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Starting…
                  </span>
                ) : (
                  <><Zap className="w-4 h-4" /> Start Interview <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </motion.div>

            {!canStart && (
              <p className="text-xs text-center text-slate-400 dark:text-slate-500 font-medium">
                Select a company and round type to continue
              </p>
            )}
          </motion.div>
        </div>
      </div>
    </DashboardLayout>
  );
}
