import { useState } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  Upload, File, Target, Clock, Trophy, PlayCircle,
  ArrowRight, TrendingUp, Zap, CheckCircle2
} from "lucide-react";
import { useSEO } from "@/lib/seo";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import type { UserProfile, MySession } from "@/lib/types";
import { COMPANY_LABELS, ROUND_TYPES } from "@/lib/types";
import { scoreColor } from "@/lib/scores";

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const COMPANY_COLORS: Record<string, string> = {
  tcs: "#1e40af", infosys: "#065f46", wipro: "#9333ea",
  hcl: "#0891b2", accenture: "#4f46e5", cognizant: "#1d4ed8",
  techm: "#0f766e", zoho: "#dc2626",
};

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

  const STAT_CARDS = [
    {
      label: "Total Sessions",
      value: isProfileLoading ? null : (profile?.sessions_used ?? 0),
      icon: Target,
      gradient: "from-blue-500 to-blue-600",
      bg: "bg-blue-50 dark:bg-blue-950/40",
      text: "text-blue-600 dark:text-blue-400",
    },
    {
      label: "Sessions Left",
      value: isProfileLoading ? null : sessionsLeft,
      icon: Clock,
      gradient: "from-teal-500 to-emerald-500",
      bg: "bg-teal-50 dark:bg-teal-950/40",
      text: "text-teal-600 dark:text-teal-400",
    },
    {
      label: "Current Plan",
      value: isProfileLoading ? null : (profile?.plan || "Free"),
      icon: Trophy,
      gradient: "from-violet-500 to-purple-600",
      bg: "bg-violet-50 dark:bg-violet-950/40",
      text: "text-violet-600 dark:text-violet-400",
      capitalize: true,
    },
    {
      label: "Avg Score",
      value: "78",
      suffix: "/100",
      icon: TrendingUp,
      gradient: "from-amber-500 to-orange-500",
      bg: "bg-amber-50 dark:bg-amber-950/40",
      text: "text-amber-600 dark:text-amber-400",
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">

        {/* ── Header ── */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-end justify-between">
          <div>
            <p className="text-sm font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">
              Welcome back{firstName ? `, ${firstName}` : ""} 👋
            </p>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white leading-tight">
              Ready to crack your<br />next interview?
            </h1>
          </div>
          <Link href="/practice">
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              className="flex items-center gap-2.5 px-6 py-3 rounded-2xl text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all duration-200"
              style={{ background: "linear-gradient(135deg,#2563eb,#0891b2,#10b981)" }}
            >
              <Zap className="w-4 h-4" />
              Start Practice
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </Link>
        </motion.div>

        {/* ── Stat cards ── */}
        <motion.div variants={stagger} initial="hidden" animate="show"
          className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STAT_CARDS.map(({ label, value, suffix, icon: Icon, gradient, bg, text, capitalize }) => (
            <motion.div key={label} variants={fadeUp}
              className={`${bg} rounded-2xl p-5 border border-white dark:border-white/5 shadow-sm hover:shadow-md transition-all duration-200`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className={`text-2xl font-black ${text} ${capitalize ? "capitalize" : ""}`}>
                {value === null
                  ? <Skeleton className="h-8 w-16" />
                  : <>{value}{suffix && <span className="text-sm font-semibold opacity-60 ml-0.5">{suffix}</span>}</>
                }
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* ── Main grid ── */}
        <div className="grid md:grid-cols-3 gap-6">

          {/* Recent Sessions */}
          <div className="md:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-900 dark:text-white">Recent Sessions</h2>
              <Link href="/progress">
                <span className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                  View all <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            </div>

            {isSessionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}
              </div>
            ) : sessions && sessions.length > 0 ? (
              <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-3">
                {sessions.slice(0, 5).map((session, i) => {
                  const companyKey = session.company;
                  const color = COMPANY_COLORS[companyKey] || "#2563eb";
                  const initial = (COMPANY_LABELS[companyKey] || session.company).charAt(0).toUpperCase();
                  const score = session.overall_score ? Math.round(session.overall_score) : null;
                  const scoreClass = score
                    ? score >= 75 ? "text-emerald-600" : score >= 50 ? "text-amber-600" : "text-red-500"
                    : "";
                  return (
                    <motion.div key={session.session_id} variants={fadeUp}>
                      <Link href={`/report/${session.session_id}`}>
                        <div className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 hover:border-blue-200 dark:hover:border-blue-700 hover:shadow-md transition-all duration-200 cursor-pointer group">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 shadow-sm"
                            style={{ background: `linear-gradient(135deg,${color},${color}bb)` }}
                          >
                            {initial}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white text-sm">
                              {COMPANY_LABELS[companyKey] || session.company}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {getRoundLabel(session.round_type)} · {format(new Date(session.created_at), "MMM d, yyyy")}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                              session.status === "completed"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-400"
                            }`}>
                              {session.status}
                            </span>
                            {score !== null && (
                              <span className={`text-base font-black w-10 text-right ${scoreClass}`}>{score}</span>
                            )}
                            <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-400 transition-colors" />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-800/40 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center mb-4 shadow-lg">
                  <PlayCircle className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-base font-black text-slate-900 dark:text-white mb-1">No sessions yet</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 text-center max-w-xs">
                  Start your first mock interview to get an AI-powered assessment.
                </p>
                <Link href="/practice">
                  <button className="px-5 py-2.5 rounded-xl text-white font-bold text-sm transition-all hover:shadow-lg"
                    style={{ background: "linear-gradient(135deg,#2563eb,#10b981)" }}>
                    Start Practice
                  </button>
                </Link>
              </motion.div>
            )}
          </div>

          {/* Sidebar: Resume + Quick links */}
          <div className="space-y-4">
            {/* Resume card */}
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-5">
              <h3 className="text-sm font-black text-slate-900 dark:text-white mb-1">Your Resume</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Upload to personalise the interview</p>

              {isProfileLoading ? (
                <Skeleton className="h-24 w-full rounded-xl" />
              ) : profile?.resume_url ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-100 dark:border-emerald-800/40">
                    <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-800/60 flex items-center justify-center">
                      <File className="w-4.5 h-4.5 text-emerald-600 dark:text-emerald-400" style={{ width: 18, height: 18 }} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-emerald-800 dark:text-emerald-300">resume.pdf</p>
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
                    <button className="w-full py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-600 text-sm font-bold text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
                      disabled={isUploading}>
                      {isUploading ? "Uploading…" : "Update Resume"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="relative border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl p-6 text-center hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
                  <input type="file" accept=".pdf"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={handleFileUpload} disabled={isUploading} />
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center mx-auto mb-3">
                    <Upload className="w-5 h-5 text-white" />
                  </div>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Click to upload PDF</p>
                  <p className="text-xs text-slate-400 mt-0.5">Max 5 MB</p>
                  {isUploading && (
                    <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 flex items-center justify-center z-20 rounded-xl">
                      <span className="text-sm font-bold text-blue-600">Uploading…</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Quick start */}
            <Link href="/practice">
              <div className="relative overflow-hidden rounded-2xl p-5 text-white cursor-pointer group hover:shadow-xl transition-all duration-300"
                style={{ background: "linear-gradient(135deg,#1e3a8a,#1d6fa6,#10b981)" }}>
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-white/10" />
                <div className="absolute -bottom-4 -left-4 w-16 h-16 rounded-full bg-white/10" />
                <Zap className="w-6 h-6 mb-3 relative z-10" />
                <p className="font-black text-base mb-1 relative z-10">Start Interview</p>
                <p className="text-white/70 text-xs relative z-10">Pick your company & round type</p>
                <div className="flex items-center gap-1 mt-3 text-white/80 text-xs font-bold relative z-10 group-hover:gap-2 transition-all">
                  Configure now <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
