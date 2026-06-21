import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Upload, File, Target, Clock, Trophy, PlayCircle,
  ArrowRight, TrendingUp, Zap, CheckCircle2, ThumbsUp, Flag, ChevronDown, ChevronUp
} from "lucide-react";
import { useSEO } from "@/lib/seo";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import type { UserProfile, MySession } from "@/lib/types";
import { COMPANY_LABELS, ROUND_TYPES } from "@/lib/types";

const ACCENT = "#51A2FF";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const GOING_WELL = [
  "Strong ability to initiate conversation and confidently present your technical background.",
  "Engaging project experience — interviewers respond positively to real-world context.",
  "Good pacing and structure in answers. You're not rushing through your responses.",
];

const WORK_ON = [
  "Use the STAR method to structure behavioural answers more clearly.",
  "Reduce filler words — 'basically' and 'so' appear frequently. Practice pausing instead.",
  "Eye contact drops slightly during technical questions. Keep the camera level.",
];

function InsightsPanel() {
  const [wellOpen, setWellOpen] = useState(true);
  const [workOpen, setWorkOpen] = useState(true);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      {/* What's going well */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-emerald-200 dark:border-emerald-800/50 shadow-sm overflow-hidden">
        <button
          onClick={() => setWellOpen(v => !v)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-emerald-50/50 dark:hover:bg-emerald-950/20 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <ThumbsUp className="w-4 h-4 text-emerald-500" />
            <span className="font-black text-slate-800 dark:text-white text-sm">What's Going Well</span>
          </div>
          {wellOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {wellOpen && (
          <div className="px-5 pb-5 space-y-3 border-t border-emerald-100 dark:border-emerald-800/30 pt-4">
            {GOING_WELL.map((pt, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pt}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* What to work on */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 dark:border-red-800/50 shadow-sm overflow-hidden">
        <button
          onClick={() => setWorkOpen(v => !v)}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-red-50/50 dark:hover:bg-red-950/20 transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Flag className="w-4 h-4 text-red-500" />
            <span className="font-black text-slate-800 dark:text-white text-sm">What to Work On</span>
          </div>
          {workOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </button>
        {workOpen && (
          <div className="px-5 pb-5 space-y-3 border-t border-red-100 dark:border-red-800/30 pt-4">
            {WORK_ON.map((pt, i) => (
              <div key={i} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{pt}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  useSEO({ title: "Dashboard — InterviewPhodo", noIndex: true });
  const [isUploading, setIsUploading] = useState(false);

  const { data: profile, isLoading: isProfileLoading, refetch: refetchProfile } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const token = await getAccessToken();
      return apiFetch<UserProfile>("/api/auth/me", token!);
    },
  });

  const { data: sessions, isLoading: isSessionsLoading } = useQuery({
    queryKey: ["sessions"],
    queryFn: async () => {
      const token = await getAccessToken();
      return apiFetch<MySession[]>("/api/sessions/my-sessions", token!);
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const token = await getAccessToken();
      const formData = new FormData();
      formData.append("resume", file);
      await apiFetch("/api/auth/upload-resume", token!, { method: "POST", body: formData });
      refetchProfile();
    } catch { /* ignore */ } finally {
      setIsUploading(false);
      if (e.target) e.target.value = "";
    }
  };

  const firstName = profile?.full_name?.split(" ")[0] || "";
  const sessionsLeft = profile ? Math.max(0, profile.sessions_limit - profile.sessions_used) : 0;
  const getRoundLabel = (val: string) => ROUND_TYPES.find(r => r.value === val)?.label || val;
  const hasSessionData = sessions && sessions.length > 0;

  const STAT_CARDS = [
    { label: "Total Sessions", value: isProfileLoading ? null : (profile?.sessions_used ?? 0), icon: Target },
    { label: "Sessions Left",  value: isProfileLoading ? null : sessionsLeft,                  icon: Clock },
    { label: "Current Plan",   value: isProfileLoading ? null : (profile?.plan || "Free"),      icon: Trophy, capitalize: true },
    { label: "Avg Score",      value: "78", suffix: "/100",                                     icon: TrendingUp },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-7">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-end justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: ACCENT }}>
              Welcome back{firstName ? `, ${firstName}` : ""} 👋
            </p>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
              Your Interview Dashboard
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your progress and start your next session</p>
          </div>
          <Link href="/practice">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200"
              style={{ background: ACCENT }}
            >
              <Zap className="w-4 h-4" />
              Start Practice
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>

        {/* ── Stat cards ── */}
        <motion.div variants={stagger} initial="hidden" animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STAT_CARDS.map(({ label, value, suffix, icon: Icon, capitalize }) => (
            <motion.div key={label} variants={fadeUp}
              className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">{label}</p>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${ACCENT}20` }}>
                  <Icon className="w-4 h-4" style={{ color: ACCENT }} />
                </div>
              </div>
              <div className={`text-2xl font-black text-slate-900 dark:text-white ${capitalize ? "capitalize" : ""}`}>
                {value === null
                  ? <Skeleton className="h-8 w-16" />
                  : <>{value}{suffix && <span className="text-sm font-semibold text-slate-400 ml-0.5">{suffix}</span>}</>
                }
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Performance Insights ── */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-black text-slate-900 dark:text-white">Performance Insights</h2>
            {!hasSessionData && (
              <span className="text-xs text-slate-400 font-medium italic">Based on your recent sessions</span>
            )}
          </div>
          {hasSessionData ? (
            <InsightsPanel />
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center">
              <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
                Complete your first interview session to unlock personalised insights.
              </p>
              <Link href="/practice">
                <button className="mt-3 px-4 py-2 rounded-lg text-white text-xs font-bold" style={{ background: ACCENT }}>
                  Start a Session
                </button>
              </Link>
            </div>
          )}
        </motion.div>

        {/* ── Main grid ── */}
        <div className="grid md:grid-cols-3 gap-5">

          {/* Recent Sessions */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-black text-slate-900 dark:text-white">Recent Sessions</h2>
              <Link href="/progress">
                <span className="text-xs font-bold hover:underline flex items-center gap-1" style={{ color: ACCENT }}>
                  View all <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            {isSessionsLoading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : sessions && sessions.length > 0 ? (
              <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-2.5">
                {sessions.slice(0, 5).map((session, i) => {
                  const score = session.overall_score ? Math.round(session.overall_score) : null;
                  const companyKey = session.company;
                  const initial = (COMPANY_LABELS[companyKey] || session.company).charAt(0).toUpperCase();
                  const scoreColor = score ? (score >= 75 ? "#10b981" : score >= 50 ? "#f59e0b" : "#ef4444") : "";
                  return (
                    <motion.div key={session.session_id} variants={fadeUp}>
                      <Link href={`/report/${session.session_id}`}>
                        <div className="flex items-center gap-3.5 p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 hover:shadow-sm transition-all duration-200 cursor-pointer group">
                          <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-black text-sm shrink-0"
                            style={{ background: ACCENT }}>
                            {initial}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-sm">
                              {COMPANY_LABELS[companyKey] || session.company}
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              {getRoundLabel(session.round_type)} · {format(new Date(session.created_at), "MMM d, yyyy")}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                              session.status === "completed"
                                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                                : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                            }`}>
                              {session.status}
                            </span>
                            {score !== null && (
                              <span className="text-base font-black w-10 text-right" style={{ color: scoreColor }}>{score}</span>
                            )}
                            <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-400 transition-colors" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-14 bg-white dark:bg-slate-800 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-3" style={{ background: `${ACCENT}20` }}>
                  <PlayCircle className="w-6 h-6" style={{ color: ACCENT }} />
                </div>
                <h3 className="text-sm font-black text-slate-900 dark:text-white mb-1">No sessions yet</h3>
                <p className="text-xs text-slate-400 mb-4 text-center max-w-xs">
                  Start your first AI mock interview and get a full performance report.
                </p>
                <Link href="/practice">
                  <button className="px-4 py-2 rounded-lg text-white font-bold text-xs" style={{ background: ACCENT }}>
                    Start Practice
                  </button>
                </Link>
              </motion.div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Resume card */}
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">Resume</h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">Upload to personalise your interview</p>

              {isProfileLoading ? (
                <Skeleton className="h-20 w-full rounded-xl" />
              ) : profile?.resume_url ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/30">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-800/50 flex items-center justify-center">
                      <File className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">resume.pdf</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                        <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">Processed</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative">
                    <input type="file" accept=".pdf"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      onChange={handleFileUpload} disabled={isUploading} />
                    <button className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-600 text-xs font-bold text-slate-500 dark:text-slate-400 hover:border-slate-300 transition-colors"
                      disabled={isUploading}>
                      {isUploading ? "Uploading…" : "Replace Resume"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-5 text-center hover:border-slate-300 dark:hover:border-slate-500 transition-colors">
                  <input type="file" accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={handleFileUpload} disabled={isUploading} />
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2" style={{ background: `${ACCENT}20` }}>
                    <Upload className="w-4 h-4" style={{ color: ACCENT }} />
                  </div>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">Click to upload PDF</p>
                  <p className="text-xs text-slate-400 mt-0.5">Max 5 MB</p>
                  {isUploading && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 flex items-center justify-center z-20 rounded-xl">
                      <span className="text-xs font-bold" style={{ color: ACCENT }}>Uploading…</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick start */}
            <Link href="/practice">
              <div className="rounded-xl p-5 text-white cursor-pointer group hover:shadow-lg transition-all duration-200"
                style={{ background: ACCENT }}>
                <Zap className="w-5 h-5 mb-2 opacity-80" />
                <p className="font-black text-sm mb-0.5">Start Interview</p>
                <p className="text-white/70 text-xs">Pick your company & round type</p>
                <div className="flex items-center gap-1 mt-3 text-white/80 text-xs font-bold group-hover:gap-2 transition-all">
                  Configure now <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
