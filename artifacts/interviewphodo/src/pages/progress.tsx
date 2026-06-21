import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, Target, Award, Layers, ThumbsUp, Flag, ChevronDown, ChevronUp } from "lucide-react";
import { useSEO } from "@/lib/seo";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";
import { format, parseISO } from "date-fns";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/auth";
import type { ProgressData } from "@/lib/types";

const ACCENT = "#51A2FF";
const CHART_COLORS = [ACCENT, "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#f97316", "#ec4899"];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const STAT_META = [
  { key: "total", icon: Layers,    label: "Total Sessions" },
  { key: "avg",   icon: Target,    label: "Avg Score" },
  { key: "best",  icon: Award,     label: "Best Score" },
  { key: "co",    icon: TrendingUp,label: "Companies" },
];

const GOING_WELL = [
  "Strong ability to initiate conversation and confidently present your technical background.",
  "Engaging project experiences — interviewers respond positively to real-world context.",
  "Good pacing across sessions. Your WPM is consistent and easy to follow.",
];

const WORK_ON = [
  "Implement the STAR method to structure behavioural responses and prevent derailing.",
  "Diversify sentence starters — reduce reliance on 'I' and 'So' to improve clarity.",
  "Eye contact drops slightly during technical questions. Keep camera at eye level.",
];

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="h-48 flex flex-col items-center justify-center gap-2 text-slate-300 dark:text-slate-600">
      <TrendingUp className="w-7 h-7 opacity-40" />
      <p className="text-xs font-medium text-slate-400 dark:text-slate-500">{text}</p>
    </div>
  );
}

function InsightsPanel({ hasSessions }: { hasSessions: boolean }) {
  const [wellOpen, setWellOpen] = useState(true);
  const [workOpen, setWorkOpen] = useState(true);

  if (!hasSessions) {
    return (
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center">
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Complete your first interview to unlock AI-powered performance insights.
        </p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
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

export default function ProgressPage() {
  useSEO({ title: "My Progress — InterviewPhodo", noIndex: true });
  const { data, isLoading } = useQuery({
    queryKey: ["my-progress"],
    queryFn: async () => {
      const token = await getAccessToken();
      return apiFetch<ProgressData>("/api/reports/my-progress", token!);
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-8 w-48 rounded-xl" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
          </div>
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-56 rounded-xl" />
            <Skeleton className="h-56 rounded-xl" />
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const trendData = (data?.score_trend || []).map((d) => ({
    date: d.date, score: d.score,
    label: (() => { try { return format(parseISO(d.date), "MMM d"); } catch { return d.date; } })(),
  }));

  const companyData = Object.entries(data?.sessions_by_company || {}).map(([k, v], i) => ({
    name: k.toUpperCase(), sessions: v, fill: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const roundData = Object.entries(data?.sessions_by_round || {}).map(([k, v], i) => ({
    name: k.replace(/_/g, " "), value: v, fill: CHART_COLORS[i % CHART_COLORS.length],
  }));

  const hasSessions = (data?.total_sessions ?? 0) > 0;

  const statValues = [
    data?.total_sessions ?? 0,
    data?.avg_score != null ? `${Math.round(data.avg_score)}/100` : "—",
    data?.best_score != null ? `${Math.round(data.best_score)}/100` : "—",
    Object.keys(data?.sessions_by_company || {}).length,
  ];

  const tooltipStyle = {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 10,
    boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
    fontSize: 11,
    fontWeight: 600,
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-7">
          <p className="text-xs font-black uppercase tracking-widest mb-1" style={{ color: ACCENT }}>Analytics</p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">My Progress</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Track your interview performance over time</p>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-5">

          {/* Stats */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STAT_META.map(({ icon: Icon, label }, i) => (
              <div key={label} className="bg-white dark:bg-slate-800 rounded-xl p-5 border border-slate-100 dark:border-slate-700 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">{label}</p>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${ACCENT}18` }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: ACCENT }} />
                  </div>
                </div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{statValues[i]}</p>
              </div>
            ))}
          </motion.div>

          {/* Performance Insights */}
          <motion.div variants={fadeUp}>
            <h2 className="text-sm font-black text-slate-900 dark:text-white mb-3">Performance Insights</h2>
            <InsightsPanel hasSessions={hasSessions} />
          </motion.div>

          {/* Score trend */}
          <motion.div variants={fadeUp}>
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${ACCENT}20` }}>
                  <TrendingUp className="w-3.5 h-3.5" style={{ color: ACCENT }} />
                </div>
                <h2 className="text-sm font-black text-slate-900 dark:text-white">Score Trend</h2>
              </div>
              {trendData.length === 0 ? (
                <EmptyChart text="No sessions yet — complete your first interview" />
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ left: -16, right: 8 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}/100`, "Score"]} />
                      <Line type="monotone" dataKey="score" stroke={ACCENT} strokeWidth={2.5}
                        dot={{ fill: ACCENT, r: 4, strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>

          {/* Company + Round */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Sessions by Company</h3>
              {companyData.length === 0 ? (
                <EmptyChart text="No data yet" />
              ) : (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={companyData} margin={{ left: -16, right: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="sessions" radius={[5, 5, 0, 0]}>
                        {companyData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm p-6">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-5">Sessions by Round</h3>
              {roundData.length === 0 ? (
                <EmptyChart text="No data yet" />
              ) : (
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={roundData} cx="50%" cy="50%" outerRadius={68} innerRadius={32}
                        dataKey="value" nameKey="name" paddingAngle={3}
                        label={({ percent }) => `${Math.round(percent * 100)}%`}
                        labelLine={false}
                      >
                        {roundData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle}
                        formatter={(v, name) => [v, String(name).replace(/_/g, " ")]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}
