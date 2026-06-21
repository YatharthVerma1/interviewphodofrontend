export interface UserProfile {
  id: string; email: string; full_name?: string | null; college?: string | null;
  branch?: string | null; graduation_year?: number | null; resume_url?: string | null;
  sessions_used: number; sessions_limit: number; plan: string; created_at?: string | null;
}
export interface SessionStartResponse {
  session_id: string; room_url: string; company: string; round_type: string; status: string;
  difficulty?: string | null; voice_id?: string | null; voice_label?: string | null;
}
export interface SessionStatus {
  session_id?: string; status: string; current_phase?: string; phase_turn?: number;
  total_turns?: number; filler_count?: number; duration_sec?: number;
  company?: string; round_type?: string;
}
export interface Report {
  id: string; session_id: string; overall_score?: number | null;
  phase_scores?: Record<string, number> | null; filler_count?: number | null;
  filler_percentage?: number | null; words_per_minute?: number | null;
  pace_verdict?: string | null; ai_closing_summary?: string | null;
  turn_breakdown?: TurnFeedback[];
}
export interface TurnFeedback {
  turn: number; phase: string; score: number; feedback: string;
  student_preview?: string; ai_preview?: string; filler_count?: number;
}
export interface MySession {
  session_id: string; company: string; round_type: string; difficulty?: string;
  status: string; created_at: string; overall_score?: number | null;
}
export interface ProgressData {
  total_sessions: number; avg_score: number; best_score: number;
  sessions_by_company: Record<string, number>; sessions_by_round: Record<string, number>;
  score_trend: Array<{ date: string; score: number }>;
}
export const COMPANIES = ["tcs","infosys","wipro","hcl","accenture","cognizant","tech_mahindra","zoho"] as const;
export const COMPANY_LABELS: Record<string, string> = {
  tcs: "TCS", infosys: "Infosys", wipro: "Wipro", hcl: "HCL",
  accenture: "Accenture", cognizant: "Cognizant", tech_mahindra: "Tech Mahindra", zoho: "Zoho"
};
export const ROUND_TYPES = [
  { value: "coaching", label: "Coaching (First-timers)" },
  { value: "technical", label: "Technical (R2-3)" },
  { value: "managerial", label: "Managerial (R5)" },
  { value: "hr", label: "HR (R6)" },
  { value: "multi_persona", label: "Panel Round" },
  { value: "full", label: "Full Mock" },
] as const;
export const DIFFICULTIES = ["easy","medium","hard"] as const;
export const PHASES = ["intro","resume_review","technical_qa","behavioral","hr_round","candidate_qa","closing"] as const;
