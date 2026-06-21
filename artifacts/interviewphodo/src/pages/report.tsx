import { useEffect, useRef } from "react";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { BarChart2, MessageSquare, Clock, Wind, Eye, Dumbbell, ArrowRight, RefreshCw, TrendingUp } from "lucide-react";
import { useSEO } from "@/lib/seo";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from "recharts";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import { scoreLabel } from "@/lib/scores";
import type { Report, TurnFeedback } from "@/lib/types";

const PHASE_LABELS: Record<string, string> = {
  intro: "Introduction", resume_review: "Resume Review",
  technical_qa: "Technical Q&A", behavioral: "Behavioral",
  hr_round: "HR Round", candidate_qa: "Candidate Q&A", closing: "Closing",
};

const CHART_COLORS = ["#2563eb", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#f97316"];

function AnimatedScore({ value }: { value: number }) {
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { damping: 20, stiffness: 80 });
  const display = useTransform(spring, (v) => Math.round(v).toString());
  const started = useRef(false);
  useEffect(() => { if (!started.current) { started.current = true; mv.set(value); } }, [value, mv]);
  return <motion.span data-testid="text-overall-score">{display}</motion.span>;
}

function scoreGradient(score: number) {
  if (score >= 80) return "from-emerald-400 to-teal-500";
  if (score >= 60) return "from-blue-400 to-blue-600";
  if (score >= 40) return "from-amber-400 to-orange-500";
  return "from-red-400 to-red-600";
}

function scoreBadgeClass(score: number) {
  if (score >= 80) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400";
  if (score >= 60) return "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400";
  if (score >= 40) return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400";
  return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";
}

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const tooltipStyle = {
  background: "#fff", border: "1px solid #e2e8f0",
  borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
  fontSize: 12, fontWeight: 600,
};

interface Props { sessionId: string; }

export default function ReportPage({ sessionId }: Props) {
  useSEO({ title: "Interview Report — InterviewPhodo", noIndex: true });

  const { data: report, isLoading } = useQuery({
    queryKey: ["report", sessionId],
    queryFn: async () => {
      const token = await getAccessToken();
      const [rep, turns] = await Promise.all([
        apiFetch<Report>(`/api/reports/session/${sessionId}`, token!),
        apiFetch<TurnFeedback[]>(`/api/reports/session/${sessionId}/turns`, token!).catch(() => [] as TurnFeedback[]),
      ]);
      return { ...rep, turn_breakdown: turns };
    },
  });

  const phaseScores = report?.phase_scores
    ? Object.entries(report.phase_scores).map(([phase, score], i) => ({
        name: PHASE_LABELS[phase] || phase,
        score: Math.round(score * 10),
        fill: CHART_COLORS[i % CHART_COLORS.length],
      }))
    : [];

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-72 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      </DashboardLayout>
    );
  }

  const overall = report?.overall_score ?? null;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Session Report</p>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white">Interview Report</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm font-mono">#{sessionId.slice(0, 8).toUpperCase()}</p>
          </div>
          <div className="flex gap-2.5 shrink-0">
            <Link href="/progress">
              <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-300 transition-colors"
                data-testid="link-view-progress">
                <BarChart2 className="w-4 h-4" /> Progress
              </button>
            </Link>
            <Link href="/practice">
              <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold text-white shadow-md hover:shadow-lg transition-all"
                style={{ background: "linear-gradient(135deg,#2563eb,#0891b2)" }}
                data-testid="link-practice-again">
                <RefreshCw className="w-4 h-4" /> Practice Again
              </button>
            </Link>
          </div>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">

          {/* Overall score hero card */}
          <motion.div variants={fadeUp}>
            <div className="relative overflow-hidden rounded-2xl p-7"
              style={{ background: "linear-gradient(135deg,#0f2460,#1a3a8a,#0891b2,#10b981)" }}>
              <div className="absolute -top-12 -right-12 w-40 h-40 rounded-full bg-white/10" />
              <div className="absolute -bottom-8 -left-8 w-28 h-28 rounded-full bg-white/10" />
              <div className="relative z-10 flex items-center gap-8">
                {/* Score ring */}
                <div className="shrink-0 text-center">
                  <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${overall != null ? scoreGradient(overall) : "from-slate-400 to-slate-500"} flex flex-col items-center justify-center shadow-2xl border-4 border-white/20`}>
                    <span className="text-4xl font-black text-white leading-none" data-testid="text-overall-score">
                      {overall != null ? <AnimatedScore value={overall} /> : "—"}
                    </span>
                    <span className="text-white/60 text-xs mt-0.5">/ 100</span>
                  </div>
                  {overall != null && (
                    <span className={`mt-2 inline-block text-xs font-black px-3 py-1 rounded-full ${scoreBadgeClass(overall)}`}>
                      {scoreLabel(overall)}
                    </span>
                  )}
                </div>

                {/* Metric grid */}
                <div className="flex-1 grid grid-cols-2 gap-2.5">
                  {[
                    { icon: Wind,         label: "Filler Words", value: report?.filler_count?.toString() ?? "—" },
                    { icon: Clock,        label: "Words/Min",    value: report?.words_per_minute != null ? Math.round(report.words_per_minute).toString() : "—" },
                    { icon: MessageSquare,label: "Pace",         value: report?.pace_verdict ?? "—" },
                    { icon: Eye,          label: "Eye Contact",  value: report?.eye_contact_score != null ? `${report.eye_contact_score}/10` : "—" },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-2.5 bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2.5 border border-white/15">
                      <Icon className="w-4 h-4 text-white/60 shrink-0" />
                      <div>
                        <p className="text-xs text-white/50 font-medium">{label}</p>
                        <p className="text-sm font-black text-white">{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Phase scores chart */}
          {phaseScores.length > 0 && (
            <motion.div variants={fadeUp}>
              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#2563eb,#0891b2)" }}>
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">Phase Performance</h2>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={phaseScores} margin={{ left: -16, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 10]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}/10`, "Score"]} />
                      <Bar dataKey="score" radius={[6, 6, 0, 0]}>
                        {phaseScores.map((e, i) => <Cell key={i} fill={e.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
                  {phaseScores.map((ps) => (
                    <div key={ps.name} className="flex items-center justify-between px-3 py-2 rounded-xl"
                      style={{ background: ps.fill + "15" }}>
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{ps.name}</span>
                      <span className="text-xs font-black ml-2" style={{ color: ps.fill }}>{ps.score}/10</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* AI Summary */}
          {report?.ai_closing_summary && (
            <motion.div variants={fadeUp}>
              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#8b5cf6,#7c3aed)" }}>
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">AI Feedback Summary</h2>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed" data-testid="text-ai-summary">
                  {report.ai_closing_summary}
                </p>
              </div>
            </motion.div>
          )}

          {/* Turn breakdown */}
          {report?.turn_breakdown && report.turn_breakdown.length > 0 && (
            <motion.div variants={fadeUp}>
              <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg,#10b981,#059669)" }}>
                    <Dumbbell className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-sm font-black text-slate-900 dark:text-white">Turn-by-Turn Breakdown</h2>
                </div>
                <div className="space-y-3">
                  {report.turn_breakdown.map((turn) => {
                    const sc = turn.score;
                    const badgeClass = sc >= 7 ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400"
                      : sc >= 5 ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                      : "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400";
                    return (
                      <div key={turn.turn} data-testid={`card-turn-${turn.turn}`}
                        className="p-4 rounded-xl border border-slate-100 dark:border-slate-700/50 hover:border-blue-200 dark:hover:border-blue-700 bg-slate-50/50 dark:bg-slate-800/40 transition-colors">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                              Turn {turn.turn}
                            </span>
                            <span className="text-xs text-slate-400 font-medium">
                              {PHASE_LABELS[turn.phase] || turn.phase}
                            </span>
                          </div>
                          <span className={`text-xs font-black px-2.5 py-1 rounded-full ${badgeClass}`}>
                            {turn.score}/10
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{turn.feedback}</p>
                        {turn.student_preview && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-700/50">
                            <p className="text-xs text-slate-400 italic">"{turn.student_preview}"</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* CTAs */}
          <motion.div variants={fadeUp} className="flex gap-3 justify-center pt-2 pb-8">
            <Link href="/progress">
              <button className="flex items-center gap-2 px-5 py-3 rounded-xl border-2 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-300 hover:border-blue-300 transition-colors">
                View All Progress <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <Link href="/practice">
              <button className="flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-bold text-white shadow-md hover:shadow-lg transition-all"
                style={{ background: "linear-gradient(135deg,#2563eb,#10b981)" }}>
                Start Another Interview <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
