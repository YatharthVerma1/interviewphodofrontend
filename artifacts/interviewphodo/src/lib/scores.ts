export function formatScore(score: number | null | undefined, max: number = 100): string {
  if (score == null) return "—";
  return `${Math.round(score)}/${max}`;
}
export function scoreColor(score: number, max: number = 100): string {
  const pct = score / max;
  if (pct >= 0.75) return "text-emerald-600";
  if (pct >= 0.5) return "text-amber-500";
  return "text-red-500";
}
export function scoreLabel(score: number, max: number = 100): string {
  const pct = score / max;
  if (pct >= 0.85) return "Excellent";
  if (pct >= 0.7) return "Good";
  if (pct >= 0.5) return "Average";
  return "Needs Work";
}
