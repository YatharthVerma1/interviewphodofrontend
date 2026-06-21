import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/lib/supabase";
import { useSEO } from "@/lib/seo";
import {
  Eye, EyeOff, Mail, Lock, ArrowRight, Loader2,
  CheckCircle2, Video, BarChart3, Trophy, Sparkles, Brain,
  ChevronDown, Clock, Briefcase
} from "lucide-react";

const ROLES = [
  "Software Engineer / Developer",
  "Data Analyst",
  "Business Analyst",
  "System Engineer",
  "Non-Tech / HR Role",
];

const TIMELINES = [
  "Interview this week",
  "Interview in 2–4 weeks",
  "Interview in 1–3 months",
  "Just exploring",
];

/* ── form schemas ─────────────────────────────────────────── */
const signInSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

const signUpSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
  confirm: z.string().min(6, "At least 6 characters"),
}).refine((d) => d.password === d.confirm, {
  message: "Passwords do not match",
  path: ["confirm"],
});

type SignInValues = z.infer<typeof signInSchema>;
type SignUpValues = z.infer<typeof signUpSchema>;

/* ── left-panel feature list ──────────────────────────────── */
const FEATURES = [
  { icon: Video,      text: "Face-to-face video AI interviewer" },
  { icon: BarChart3,  text: "Real-time scoring across 7 dimensions" },
  { icon: Trophy,     text: "8 companies · 6 round types" },
  { icon: Brain,      text: "Eye contact & confidence tracking" },
  { icon: Sparkles,   text: "Free to start — no credit card" },
];

/* ── Google logo SVG ──────────────────────────────────────── */
function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" className="shrink-0">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

/* ── password input with show/hide ───────────────────────── */
function PasswordInput({
  placeholder, value, onChange, error,
}: {
  placeholder: string; value: string;
  onChange: (v: string) => void; error?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="relative">
        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type={show ? "text" : "password"}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full pl-10 pr-10 py-3 rounded-xl border bg-white/70 text-slate-800 placeholder-slate-400 text-sm outline-none transition-all duration-200
            focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 focus:bg-white
            ${error ? "border-red-400 bg-red-50/40" : "border-slate-200 hover:border-slate-300"}`}
        />
        <button type="button" onClick={() => setShow(!show)}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
          {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}

/* ── email input ─────────────────────────────────────────── */
function EmailInput({
  value, onChange, error,
}: {
  value: string; onChange: (v: string) => void; error?: string;
}) {
  return (
    <div>
      <div className="relative">
        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        <input
          type="email"
          placeholder="you@college.edu"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full pl-10 pr-4 py-3 rounded-xl border bg-white/70 text-slate-800 placeholder-slate-400 text-sm outline-none transition-all duration-200
            focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400 focus:bg-white
            ${error ? "border-red-400 bg-red-50/40" : "border-slate-200 hover:border-slate-300"}`}
        />
      </div>
      {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
    </div>
  );
}

/* ── main page ───────────────────────────────────────────── */
export default function LoginPage() {
  useSEO({
    title: "Sign In — InterviewPhodo",
    description: "Sign in or create your free InterviewPhodo account to start AI mock interviews.",
    noIndex: false,
  });

  const [, setLocation] = useLocation();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedTimeline, setSelectedTimeline] = useState("");

  /* sign-in form */
  const signInForm = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
  });

  /* sign-up form */
  const signUpForm = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: "", password: "", confirm: "" },
  });

  /* switch mode — clear state */
  const switchMode = (next: "signin" | "signup") => {
    setMode(next);
    setError(null);
    setSuccess(null);
    setShowForgot(false);
    signInForm.reset();
    signUpForm.reset();
  };

  /* Google OAuth */
  const handleGoogle = async () => {
    setIsGoogleLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) throw error;
    } catch (err: any) {
      setError(err.message || "Google sign-in failed");
      setIsGoogleLoading(false);
    }
  };

  /* email sign-in */
  const handleSignIn = async (data: SignInValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email, password: data.password,
      });
      if (error) throw error;
      setLocation("/dashboard");
    } catch (err: any) {
      setError(err.message || "Sign in failed");
    } finally {
      setIsLoading(false);
    }
  };

  /* email sign-up */
  const handleSignUp = async (data: SignUpValues) => {
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signUp({
        email: data.email, password: data.password,
      });
      if (error) throw error;
      setShowOnboarding(true);
    } catch (err: any) {
      setError(err.message || "Sign up failed");
    } finally {
      setIsLoading(false);
    }
  };

  /* onboarding continue */
  const handleOnboardingContinue = () => {
    if (!selectedRole || !selectedTimeline) return;
    localStorage.setItem("ip_onboarding", JSON.stringify({ role: selectedRole, timeline: selectedTimeline }));
    setShowOnboarding(false);
    setSuccess("Account created! Check your email for the confirmation link.");
  };

  /* forgot password */
  const handleForgotPassword = async () => {
    const email = signInForm.getValues("email");
    if (!email) { setError("Enter your email above first."); return; }
    setIsLoading(true);
    setError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      setSuccess("Password reset link sent to your email.");
      setShowForgot(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans','Inter',sans-serif" }}>

      {/* ── LEFT PANEL — gradient feature showcase ── */}
      <div className="hidden lg:flex flex-col justify-between w-[46%] shrink-0 relative overflow-hidden p-12"
        style={{ background: "linear-gradient(145deg,#1e3a8a 0%,#1d6fa6 45%,#0d9488 80%,#059669 100%)" }}>

        {/* decorative orbs */}
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full opacity-20"
          style={{ background: "radial-gradient(circle,white,transparent)" }} />
        <div className="absolute -bottom-32 -right-16 w-80 h-80 rounded-full opacity-15"
          style={{ background: "radial-gradient(circle,white,transparent)" }} />
        <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full opacity-10"
          style={{ background: "radial-gradient(circle,white,transparent)" }} />

        {/* logo */}
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <Link href="/">
            <img src="/logo.png" alt="InterviewPhodo" className="h-12 w-auto object-contain brightness-0 invert opacity-95" />
          </Link>
        </motion.div>

        {/* center copy */}
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
          className="space-y-8">
          <div>
            <p className="text-emerald-200 text-sm font-bold tracking-widest uppercase mb-4">Why InterviewPhodo?</p>
            <h2 className="text-3xl xl:text-4xl font-black text-white leading-tight">
              Make your mistakes here,<br/>
              <span className="text-emerald-300">not in front of HR.</span>
            </h2>
            <p className="mt-4 text-white/70 text-base leading-relaxed">
              India's first face-to-face video AI interviewer — real pressure, honest feedback, instant scores.
            </p>
          </div>

          <div className="space-y-4">
            {FEATURES.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + i * 0.08 }}
                className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center shrink-0 border border-white/20">
                  <f.icon className="w-4.5 h-4.5 text-emerald-200" style={{ width: 18, height: 18 }} />
                </div>
                <span className="text-white/85 text-sm font-semibold">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* bottom quote */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.8 }}
          className="relative z-10">
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-5">
            <div className="flex mb-3">
              {[1,2,3,4,5].map(i => (
                <svg key={i} className="w-4 h-4 text-yellow-300 fill-yellow-300" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <p className="text-white/85 text-sm leading-relaxed italic">
              "After 5 sessions the video AI felt more real than the actual TCS interview. Landed it first try."
            </p>
            <p className="text-white/50 text-xs mt-2.5 font-semibold">— Arjun S., NIT Trichy → TCS Digital</p>
          </div>
        </motion.div>
      </div>

      {/* ── RIGHT PANEL — glass form ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 sm:p-10 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#f0f9ff 0%,#f8fafc 50%,#f0fdf4 100%)" }}>

        {/* subtle background orbs */}
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl opacity-40"
          style={{ background: "radial-gradient(circle,#bfdbfe,transparent)" }} />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full blur-3xl opacity-30"
          style={{ background: "radial-gradient(circle,#a7f3d0,transparent)" }} />

        {/* mobile logo */}
        <div className="lg:hidden mb-8">
          <Link href="/">
            <img src="/logo.png" alt="InterviewPhodo" className="h-10 w-auto object-contain" />
          </Link>
        </div>

        {/* glass card */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md relative z-10"
        >
          <div className="bg-white/80 backdrop-blur-2xl border border-white/70 rounded-3xl shadow-2xl shadow-slate-200/60 overflow-hidden">

            {/* mode toggle tabs */}
            <div className="flex border-b border-slate-100">
              {(["signin","signup"] as const).map((m) => (
                <button key={m} onClick={() => switchMode(m)}
                  className={`flex-1 py-4 text-sm font-black tracking-tight transition-all duration-300 relative ${
                    mode === m ? "text-blue-700" : "text-slate-400 hover:text-slate-600"
                  }`}>
                  {m === "signin" ? "Sign In" : "Create Account"}
                  {mode === m && (
                    <motion.div layoutId="tab-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                      style={{ background: "linear-gradient(90deg,#3b6fd4,#10b981)" }} />
                  )}
                </button>
              ))}
            </div>

            <div className="p-8">
              {/* feedback banners */}
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div key="error"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mb-5 flex items-start gap-2.5 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                    <p className="text-red-700 text-sm font-semibold leading-relaxed">{error}</p>
                  </motion.div>
                )}
                {success && (
                  <motion.div key="success"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: "auto" }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    className="mb-5 flex items-start gap-2.5 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                    <p className="text-emerald-700 text-sm font-semibold leading-relaxed">{success}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Google OAuth */}
              <button onClick={handleGoogle} disabled={isGoogleLoading}
                className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] text-slate-700 font-bold text-sm py-3.5 rounded-xl shadow-sm transition-all duration-200 disabled:opacity-60 mb-5">
                {isGoogleLoading
                  ? <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
                  : <GoogleIcon />
                }
                Continue with Google
              </button>

              {/* divider */}
              <div className="flex items-center gap-4 mb-5">
                <div className="flex-1 h-px bg-slate-200" />
                <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">or</span>
                <div className="flex-1 h-px bg-slate-200" />
              </div>

              {/* sign-in form */}
              <AnimatePresence mode="wait">
                {mode === "signin" && (
                  <motion.div key="signin"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.25 }}>
                    <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5">Email</label>
                        <EmailInput
                          value={signInForm.watch("email")}
                          onChange={(v) => signInForm.setValue("email", v)}
                          error={signInForm.formState.errors.email?.message}
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="block text-xs font-black text-slate-600 uppercase tracking-wider">Password</label>
                          <button type="button" onClick={() => setShowForgot(true)}
                            className="text-xs text-blue-500 hover:text-blue-700 font-semibold transition-colors">
                            Forgot password?
                          </button>
                        </div>
                        <PasswordInput
                          placeholder="••••••••"
                          value={signInForm.watch("password")}
                          onChange={(v) => signInForm.setValue("password", v)}
                          error={signInForm.formState.errors.password?.message}
                        />
                      </div>

                      {/* forgot password inline */}
                      <AnimatePresence>
                        {showForgot && (
                          <motion.div key="forgot"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-3">
                            <p className="text-blue-700 text-xs font-semibold mb-2">
                              We'll send a reset link to the email above.
                            </p>
                            <div className="flex gap-2">
                              <button type="button" onClick={handleForgotPassword} disabled={isLoading}
                                className="text-xs font-black text-white px-4 py-1.5 rounded-lg transition-all duration-200"
                                style={{ background: "linear-gradient(135deg,#3b6fd4,#2b9fc4)" }}>
                                Send Reset Link
                              </button>
                              <button type="button" onClick={() => setShowForgot(false)}
                                className="text-xs font-bold text-slate-500 hover:text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                                Cancel
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <button type="submit" disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 text-white font-black text-sm py-3.5 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all duration-200 disabled:opacity-70 mt-2"
                        style={{ background: "linear-gradient(135deg,#3b6fd4,#2b9fc4)" }}>
                        {isLoading
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>
                        }
                      </button>
                    </form>
                  </motion.div>
                )}

                {/* sign-up form */}
                {mode === "signup" && !showOnboarding && (
                  <motion.div key="signup"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}>
                    <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5">Email</label>
                        <EmailInput
                          value={signUpForm.watch("email")}
                          onChange={(v) => signUpForm.setValue("email", v)}
                          error={signUpForm.formState.errors.email?.message}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5">Password</label>
                        <PasswordInput
                          placeholder="At least 6 characters"
                          value={signUpForm.watch("password")}
                          onChange={(v) => signUpForm.setValue("password", v)}
                          error={signUpForm.formState.errors.password?.message}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5">Confirm Password</label>
                        <PasswordInput
                          placeholder="Repeat your password"
                          value={signUpForm.watch("confirm")}
                          onChange={(v) => signUpForm.setValue("confirm", v)}
                          error={signUpForm.formState.errors.confirm?.message}
                        />
                      </div>

                      <button type="submit" disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 text-white font-black text-sm py-3.5 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all duration-200 disabled:opacity-70 mt-2"
                        style={{ background: "linear-gradient(135deg,#3b6fd4,#2b9fc4)" }}>
                        {isLoading
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <><span>Create Free Account</span><ArrowRight className="w-4 h-4" /></>
                        }
                      </button>

                      <p className="text-center text-xs text-slate-400 leading-relaxed pt-1">
                        By creating an account you agree to our{" "}
                        <span className="text-blue-500 hover:underline cursor-pointer">Terms</span>
                        {" "}and{" "}
                        <span className="text-blue-500 hover:underline cursor-pointer">Privacy Policy</span>.
                      </p>
                    </form>
                  </motion.div>
                )}

                {/* onboarding step — shown after successful signup */}
                {mode === "signup" && showOnboarding && (
                  <motion.div key="onboarding"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}>

                    {/* step header */}
                    <div className="text-center mb-6">
                      <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-100 text-blue-600 text-xs font-black px-3 py-1 rounded-full mb-3">
                        <Sparkles className="w-3 h-3" /> Almost there!
                      </div>
                      <h3 className="text-lg font-black text-slate-800">Tailor your experience</h3>
                      <p className="text-xs text-slate-400 mt-1 font-medium">Takes under 10 seconds</p>
                    </div>

                    {/* progress dots */}
                    <div className="flex items-center justify-center gap-2 mb-6">
                      {["Account","Setup","Done"].map((label, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <div className={`flex flex-col items-center gap-1`}>
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all ${
                              i === 0 ? "bg-emerald-500 text-white" :
                              i === 1 ? "text-white" : "bg-slate-200 text-slate-400"
                            }`} style={i === 1 ? { background: "linear-gradient(135deg,#3b6fd4,#2b9fc4)" } : {}}>
                              {i === 0 ? <CheckCircle2 className="w-3.5 h-3.5" /> : i + 1}
                            </div>
                            <span className={`text-[9px] font-bold ${i === 1 ? "text-blue-600" : "text-slate-400"}`}>{label}</span>
                          </div>
                          {i < 2 && <div className={`w-8 h-px mb-3 ${i === 0 ? "bg-emerald-400" : "bg-slate-200"}`} />}
                        </div>
                      ))}
                    </div>

                    <div className="space-y-4">
                      {/* Role select */}
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-blue-500" /> Your Target Role
                        </label>
                        <div className="relative">
                          <select
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(e.target.value)}
                            className={`w-full appearance-none pl-4 pr-10 py-3 rounded-xl border bg-white text-sm font-semibold outline-none transition-all duration-200 cursor-pointer
                              focus:ring-2 focus:ring-blue-400/40 focus:border-blue-400
                              ${selectedRole ? "text-slate-800 border-blue-300" : "text-slate-400 border-slate-200"}`}>
                            <option value="" disabled>Select a role</option>
                            {ROLES.map((r) => (
                              <option key={r} value={r}>{r}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* Timeline select */}
                      <div>
                        <label className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-emerald-500" /> Interview Timeline
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {TIMELINES.map((t) => (
                            <button key={t} type="button"
                              onClick={() => setSelectedTimeline(t)}
                              className={`px-3 py-2.5 rounded-xl border text-xs font-bold text-left transition-all duration-200 ${
                                selectedTimeline === t
                                  ? "border-blue-400 bg-blue-50 text-blue-700 shadow-sm"
                                  : "border-slate-200 bg-white text-slate-500 hover:border-blue-200 hover:bg-blue-50/50"
                              }`}>
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleOnboardingContinue}
                        disabled={!selectedRole || !selectedTimeline}
                        className="w-full flex items-center justify-center gap-2 text-white font-black text-sm py-3.5 rounded-xl shadow-lg hover:shadow-xl active:scale-[0.98] transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed mt-2"
                        style={{ background: "linear-gradient(135deg,#3b6fd4,#2b9fc4)" }}>
                        <span>Continue</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* back to home */}
          <p className="text-center text-sm text-slate-400 mt-6 font-medium">
            <Link href="/" className="hover:text-blue-500 transition-colors font-semibold">
              ← Back to InterviewPhodo
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
