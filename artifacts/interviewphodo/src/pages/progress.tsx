import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, Target, Award, Layers } from "lucide-react";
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

const CHART_COLORS = ["#2563eb", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4", "#f97316", "#ec4899"];

const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const fadeUp = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } };

const STAT_META = [
  { key: "total", icon: Layers,    label: "Total Sessions", gradient: "from-blue-500 to-blue-600",    bg: "bg-blue-50 dark:bg-blue-950/40",    text: "text-blue-600 dark:text-blue-400" },
  { key: "avg",   icon: Target,    label: "Avg Score",      gradient: "from-teal-500 to-emerald-500", bg: "bg-teal-50 dark:bg-teal-950/40",    text: "text-teal-600 dark:text-teal-400" },
  { key: "best",  icon: Award,     label: "Best Score",     gradient: "from-violet-500 to-purple-600",bg: "bg-violet-50 dark:bg-violet-950/40",text: "text-violet-600 dark:text-violet-400" },
  { key: "co",    icon: TrendingUp,label: "Companies",      gradient: "from-amber-500 to-orange-500", bg: "bg-amber-50 dark:bg-amber-950/40",  text: "text-amber-600 dark:text-amber-400" },
];

function EmptyChart({ text }: { text: string }) {
  return (
    <div className="h-48 flex flex-col items-center justify-center gap-2 text-slate-400 dark:text-slate-500">
      <TrendingUp className="w-8 h-8 opacity-30" />
      <p className="text-sm font-medium">{text}</p>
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
            {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-72 rounded-2xl" />
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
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

  const statValues = [
    data?.total_sessions ?? 0,
    data?.avg_score != null ? `${Math.round(data.avg_score)}/100` : "—",
    data?.best_score != null ? `${Math.round(data.best_score)}/100` : "—",
    Object.keys(data?.sessions_by_company || {}).length,
  ];

  const tooltipStyle = {
    background: "var(--tooltip-bg, #fff)",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    fontSize: 12,
    fontWeight: 600,
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <p className="text-xs font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-1">Analytics</p>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">My Progress</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track your interview performance over time</p>
        </motion.div>

        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">

          {/* Stats */}
          <motion.div variants={fadeUp} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {STAT_META.map(({ icon: Icon, label, gradient, bg, text }, i) => (
              <div key={label} className={`${bg} rounded-2xl p-5 border border-white dark:border-white/5 shadow-sm`}>
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-3 shadow-sm`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <p className={`text-2xl font-black ${text}`}>{statValues[i]}</p>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">{label}</p>
              </div>
            ))}
          </motion.div>

          {/* Score trend */}
          <motion.div variants={fadeUp}>
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg,#2563eb,#0891b2)" }}>
                  <TrendingUp className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-sm font-black text-slate-900 dark:text-white">Score Trend</h2>
              </div>
              {trendData.length === 0 ? (
                <EmptyChart text="No sessions yet — complete your first interview" />
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ left: -16, right: 8 }}>
                      <defs>
                        <linearGradient id="scoreGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#2563eb" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}/100`, "Score"]} />
                      <Line type="monotone" dataKey="score" stroke="url(#scoreGrad)" strokeWidth={3}
                        dot={{ fill: "#2563eb", r: 5, strokeWidth: 2, stroke: "#fff" }}
                        activeDot={{ r: 7, stroke: "#fff", strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </motion.div>

          {/* Company + Round */}
          <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
              <h3 className="text-sm font-black text-slate-900 dark:text-white mb-5">Sessions by Company</h3>
              {companyData.length === 0 ? (
                <EmptyChart text="No data yet" />
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={companyData} margin={{ left: -16, right: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="sessions" radius={[6, 6, 0, 0]}>
                        {companyData.map((e, i) => <Cell key={i} fill={e.fill} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-700/50 shadow-sm p-6">
              <h3 className="text-sm font-black text-slate-900 dark:text-white mb-5">Sessions by Round</h3>
              {roundData.length === 0 ? (
                <EmptyChart text="No data yet" />
              ) : (
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={roundData} cx="50%" cy="50%" outerRadius={72} innerRadius={36}
                        dataKey="value" nameKey="name" paddingAngle={3}
                        label={({ name, percent }) => `${Math.round(percent * 100)}%`}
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
