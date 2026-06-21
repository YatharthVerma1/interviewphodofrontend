import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "framer-motion";
import { Link } from "wouter";
import {
  ArrowRight, Mic, BarChart3, Sparkles, CheckCircle2,
  Star, ChevronRight, Zap, Shield, Trophy, Play,
  TrendingUp, MessageSquare, Clock, Video, Eye, Brain, Layers, Activity,
  Building2, RefreshCw, Globe
} from "lucide-react";

/* ─── smooth-scroll nav helper ───────────────────────────── */
function scrollTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

/* ─── count-up ───────────────────────────────────────────── */
function useCountUp(target: number, duration = 1800, start = false) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let t0: number | null = null;
    const tick = (ts: number) => {
      if (!t0) t0 = ts;
      const p = Math.min((ts - t0) / duration, 1);
      setValue(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [start, target, duration]);
  return value;
}

/* ─── animated transcript preview card ───────────────────── */
const LINES = [
  { role: "ai",  text: "Tell me about your final-year project and your role in it." },
  { role: "you", text: "I built a real-time chat app using React and Socket.io. I handled the entire frontend…" },
  { role: "ai",  text: "Good. What was the biggest technical challenge you faced?" },
  { role: "you", text: "Managing concurrent connections — I solved it with Redis pub/sub…" },
];

function InterviewPreviewCard() {
  const [visible, setVisible] = useState(0);
  const [score, setScore] = useState(61);

  useEffect(() => {
    const ts = LINES.map((_, i) => setTimeout(() => setVisible(i + 1), 1000 + i * 1700));
    let v = 61;
    const iv = setInterval(() => { v = Math.min(v + 1, 86); setScore(v); if (v >= 86) clearInterval(iv); }, 85);
    return () => { ts.forEach(clearTimeout); clearInterval(iv); };
  }, []);

  return (
    <div className="relative w-full max-w-md mx-auto select-none">
      {/* glow */}
      <div className="absolute -inset-6 bg-gradient-to-br from-blue-400/25 via-teal-300/15 to-emerald-400/20 rounded-3xl blur-3xl" />

      <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200/70 overflow-hidden">
        {/* title bar – blue→teal gradient matching the CTA card */}
        <div className="px-5 py-3.5 flex items-center justify-between"
          style={{ background: "linear-gradient(135deg,#3b6fd4 0%,#2b9fc4 60%,#10b981 100%)" }}>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-400/80" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-300 animate-pulse" />
          </div>
          <div className="flex items-center gap-2 text-white/90 text-xs font-semibold">
            <Video className="w-3.5 h-3.5" />
            <span>VIDEO INTERVIEW · TCS TECHNICAL</span>
          </div>
          <div className="flex items-center gap-1.5 text-white/75 text-xs">
            <Clock className="w-3 h-3" /><span>08:22</span>
          </div>
        </div>

        {/* video + score row */}
        <div className="px-5 pt-4 pb-2 flex items-center gap-4">
          {/* fake AI video agent avatar */}
          <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0"
            style={{ background: "linear-gradient(135deg,#3b6fd4,#10b981)" }}>
            <div className="absolute inset-0 flex items-center justify-center">
              <svg viewBox="0 0 48 48" className="w-10 h-10" fill="none">
                <circle cx="24" cy="18" r="8" fill="white" fillOpacity="0.9"/>
                <ellipse cx="24" cy="38" rx="14" ry="9" fill="white" fillOpacity="0.7"/>
              </svg>
            </div>
            <motion.div
              className="absolute bottom-0 left-0 right-0 h-1 rounded-b-xl"
              style={{ background: "rgba(16,185,129,0.8)" }}
              animate={{ scaleX: [0.3, 1, 0.5, 0.8, 0.4, 1] }}
              transition={{ duration: 2.2, repeat: Infinity }}
            />
          </div>
          {/* score ring */}
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12">
              <svg viewBox="0 0 36 36" className="w-12 h-12 -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3"/>
                <circle cx="18" cy="18" r="15.9" fill="none"
                  stroke="url(#sg)" strokeWidth="3" strokeLinecap="round"
                  strokeDasharray={`${(score/100)*100} 100`}
                  style={{ transition: "stroke-dasharray 0.3s ease" }}/>
                <defs>
                  <linearGradient id="sg" x1="1" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3b6fd4"/>
                    <stop offset="100%" stopColor="#10b981"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-700">{score}</span>
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide">Live Score</p>
              <p className="text-sm font-black text-emerald-600">↑ Improving</p>
            </div>
          </div>
          <div className="ml-auto flex gap-1.5 flex-wrap justify-end">
            {["Clarity","Pace","Eye Contact"].map((t,i) => (
              <span key={i} className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                style={{ background:"#eff6ff", color:"#2563eb", borderColor:"#bfdbfe" }}>{t}</span>
            ))}
          </div>
        </div>

        {/* transcript */}
        <div className="px-5 py-3 space-y-3 min-h-[170px]">
          {LINES.slice(0, visible).map((ln, i) => (
            <motion.div key={i} initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }}
              className={`flex gap-2.5 ${ln.role==="you"?"flex-row-reverse":""}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-[10px] font-black text-white`}
                style={ ln.role==="ai"
                  ? { background:"linear-gradient(135deg,#3b6fd4,#10b981)" }
                  : { background:"linear-gradient(135deg,#10b981,#059669)" }
                }>
                {ln.role==="ai"?"AI":"U"}
              </div>
              <div className={`max-w-[75%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                ln.role==="ai"
                  ? "bg-slate-100 text-slate-700 rounded-tl-none"
                  : "text-white rounded-tr-none"
              }`}
                style={ln.role==="you"?{background:"linear-gradient(135deg,#3b6fd4,#2b9fc4)"}:{}}>
                {ln.text}
                {i===visible-1 && <span className="inline-block ml-1 w-1 h-3 bg-current opacity-60 animate-pulse rounded-sm"/>}
              </div>
            </motion.div>
          ))}
        </div>

        {/* waveform bar */}
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Mic className="w-3.5 h-3.5 text-red-500 animate-pulse"/><span>Recording…</span>
          </div>
          <div className="flex gap-1">
            {[0.3,0.7,0.5,1,0.6,0.8,0.4,0.9,0.6,0.7].map((h,i)=>(
              <motion.div key={i} className="w-0.5 rounded-full"
                style={{ height:`${h*18+4}px`, transformOrigin:"bottom",
                  background:"linear-gradient(to top,#3b6fd4,#10b981)" }}
                animate={{ scaleY:[h,h*1.9,h] }}
                transition={{ duration:0.55, repeat:Infinity, delay:i*0.07 }}/>
            ))}
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
            style={{background:"#f0fdf4",color:"#16a34a",borderColor:"#bbf7d0"}}>No fillers ✓</span>
        </div>
      </div>

      {/* floating badges */}
      <motion.div animate={{y:[0,-7,0]}} transition={{duration:3,repeat:Infinity,ease:"easeInOut"}}
        className="absolute -left-10 top-14 bg-white rounded-xl shadow-xl border border-slate-100 px-3 py-2 flex items-center gap-2">
        <Eye className="w-4 h-4 text-blue-500"/>
        <span className="text-xs font-black text-slate-700">Eye Contact: 94%</span>
      </motion.div>
      <motion.div animate={{y:[0,7,0]}} transition={{duration:3.5,repeat:Infinity,ease:"easeInOut",delay:0.6}}
        className="absolute -right-8 bottom-16 bg-white rounded-xl shadow-xl border border-slate-100 px-3 py-2 flex items-center gap-2">
        <TrendingUp className="w-4 h-4 text-emerald-500"/>
        <span className="text-xs font-black text-slate-700">Score +18 pts</span>
      </motion.div>
    </div>
  );
}

/* ─── company logo data — real PNGs from /public/logos/ ────── */
const COMPANY_LOGOS = [
  { name:"TCS",           file:"/logos/tcs.png",          large:false },
  { name:"Infosys",       file:"/logos/infosys.png",      large:false },
  { name:"Wipro",         file:"/logos/wipro.png",        large:true  },
  { name:"HCL",           file:"/logos/hcl.png",          large:true  },
  { name:"Accenture",     file:"/logos/accenture.png",    large:false },
  { name:"Cognizant",     file:"/logos/cognizant.png",    large:false },
  { name:"Tech Mahindra", file:"/logos/techmahindra.png", large:true  },
  { name:"Zoho",          file:"/logos/zoho.png",         large:true  },
];

/* ─── features ───────────────────────────────────────────── */
const FEATURES = [
  {
    icon: Video,
    color: "blue",
    title: "Video AI Agent Interview",
    desc: "Unlike voice-only platforms, InterviewPhodo puts an AI video agent face-to-face with you — so you practice eye contact, body language, and live presence, not just your words.",
    points: ["AI face visible on-screen like a real interviewer","Eye-contact tracking & score","Posture detection & body language scoring","Realistic pressure: camera-on, real-time"],
  },
  {
    icon: BarChart3,
    color: "emerald",
    title: "7-Dimension Score Report",
    desc: "Every answer scored on technical accuracy, communication clarity, pace (WPM), filler words, eye contact, confidence, and structure — instantly after each turn.",
    points: ["Turn-by-turn breakdown","Filler word detection","WPM, eye-contact & posture analytics"],
  },
  {
    icon: Trophy,
    color: "violet",
    title: "Company-Specific Formats",
    desc: "TCS NQT Technical, Infosys InfyTQ, Zoho HR, Accenture Managerial. Exact rounds, exact question styles — no guessing.",
    points: ["8 companies · 6 round types","Easy → Hard difficulty","Resume-aware follow-ups"],
  },
];

/* ─── how it works ───────────────────────────────────────── */
const STEPS = [
  { num:"01", icon:Zap,       title:"Pick Your Target",      body:"Choose company, round type, and difficulty — from TCS NQT to Accenture HR." },
  { num:"02", icon:Video,     title:"Face the Video AI",     body:"Camera on. AI interviewer appears on screen. Speak naturally — it listens, responds, and challenges you in real time." },
  { num:"03", icon:BarChart3, title:"Get Scored Instantly",  body:"Full report: per-turn scores, filler count, WPM, eye contact, AI summary, and precise improvement tips." },
  { num:"04", icon:Trophy,    title:"Track Your Growth",     body:"Watch your scores climb across sessions. Know exactly which companies and rounds you're ready for." },
];

/* ─── testimonials ───────────────────────────────────────── */
const TESTIMONIALS = [
  {
    name:"Arjun Sharma", college:"NIT Trichy, CSE 2024", company:"TCS Digital",
    quote:"The video AI felt uncomfortably real — which is exactly what I needed. When I walked into the actual TCS interview, I already knew how to handle the pressure.",
    score:89, avatar:"AS", grad:"from-blue-500 to-blue-700",
  },
  {
    name:"Priya Nair", college:"VIT Vellore, IT 2024", company:"Infosys SP",
    quote:"I had no idea I was saying 'basically' 20+ times per answer until the report showed me. Fixed it in a week. The eye contact tracker was a game-changer.",
    score:84, avatar:"PN", grad:"from-emerald-400 to-emerald-600",
  },
  {
    name:"Rohan Gupta", college:"BITS Pilani, ECE 2024", company:"Accenture",
    quote:"Behavioural rounds used to blank me out. Having an AI face on screen made the practice feel real enough that I stopped freezing. Cleared Accenture's final round first try.",
    score:91, avatar:"RG", grad:"from-violet-400 to-violet-600",
  },
];

/* ─── pricing ────────────────────────────────────────────── */
const PLANS = [
  {
    name:"Starter", price:"Free", sub:"3 mock sessions",
    features:["3 full AI video interviews","7-dimension score report","2 companies","Email support"],
    cta:"Start Free", highlight:false,
  },
  {
    name:"Pro", price:"₹299", sub:"per month",
    features:["Unlimited video mock interviews","All 8 companies + 6 rounds","Eye-contact & posture detection scoring","Progress tracker & charts","Resume upload & analysis","Priority support"],
    cta:"Get Pro", highlight:true, badge:"Most Popular",
  },
  {
    name:"Placement Pack", price:"₹799", sub:"3-month one-time",
    features:["Everything in Pro","3 months unlimited access","Panel (multi-persona) round","Full simulation mode","Q&A bank per company"],
    cta:"Best Value", highlight:false,
  },
];

/* ─── unique differentiators ─────────────────────────────── */
const UNIQUE_FEATURES = [
  {
    icon: Building2,
    badge: null, badgeColor: "",
    title: "Built for Indian placement drives",
    desc: "TCS bond questions, Wipro relocation traps, Zoho puzzle rounds — real questions Indian interviewers ask that no global platform knows about.",
  },
  {
    icon: Video,
    badge: null, badgeColor: "",
    title: "Real video call, not a chatbot",
    desc: "A talking AI interviewer face on screen. Your camera on. Feels like an actual TCS video interview — not a text Q&A box like every competitor.",
  },
  {
    icon: Brain,
    badge: null, badgeColor: "",
    title: "Remembers your past interviews",
    desc: "Session 4 is completely different from session 1. The AI tracks what you were asked, your recurring mistakes, and your weak areas — and challenges you harder each time.",
  },
  {
    icon: Layers,
    badge: "AI-powered", badgeColor: "#3b6fd4",
    title: "Structured like a real interview",
    desc: "7-phase flow: Intro → Resume → Technical → Behavioral → HR Round → Your Questions → Detailed Report. Exactly the structure real placement interviews follow.",
  },
  {
    icon: Activity,
    badge: "Only us", badgeColor: "#ef4444",
    title: "Live posture coaching",
    desc: "Camera detects slouching and wandering eye contact in real-time. Gets flagged on screen during the interview — just like a real interviewer would notice.",
  },
  {
    icon: Mic,
    badge: "Only us", badgeColor: "#ef4444",
    title: "Live speech analysis",
    desc: "Counts \"um\", \"basically\", \"you know\" in real-time on screen. Tracks your words per minute. Tells you exactly how many filler words you used and how to cut them.",
  },
  {
    icon: Shield,
    badge: "India-only", badgeColor: "#d97706",
    title: "HR trap question training",
    desc: "\"Are you okay with the 2-year bond?\" and \"What is your expected CTC?\" are questions students always get wrong. We ask them, then coach you on the right answer.",
  },
  {
    icon: RefreshCw,
    badge: "AI-powered", badgeColor: "#3b6fd4",
    title: "Never repeats a question",
    desc: "Questions are generated fresh every session from hundreds of topic areas — not read from a fixed list. Session 10 feels completely different from session 1.",
  },
  {
    icon: Globe,
    badge: "Free to start", badgeColor: "#10b981",
    title: "No app download needed",
    desc: "Open the link, allow camera and mic, start your mock interview in 30 seconds. Works entirely in your browser — no install, no account setup friction.",
  },
] as const;

/* ─── MAIN PAGE ──────────────────────────────────────────── */
export default function LandingPage() {
  const heroRef  = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const [statsVisible, setStatsVisible] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  /* parallax */
  const { scrollYProgress } = useScroll({ target: heroRef, offset:["start start","end start"] });
  const heroY       = useTransform(scrollYProgress,[0,1],[0,80]);
  const heroOpacity = useTransform(scrollYProgress,[0,0.6],[1,0]);

  /* scroll-aware navbar */
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 40));

  /* stats count-ups — honest numbers for a new product */
  const companies  = useCountUp(8,    1200, statsVisible);
  const rounds     = useCountUp(6,    1000, statsVisible);
  const dimensions = useCountUp(7,    900,  statsVisible);
  const free       = useCountUp(100,  800,  statsVisible);   /* % free */

  useEffect(() => {
    const el = statsRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setStatsVisible(true); }, { threshold:0.4 });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden"
      style={{ fontFamily:"'Plus Jakarta Sans','Inter',sans-serif" }}>

      {/* ── animated bg orbs ── */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div animate={{x:[0,40,0],y:[0,-30,0]}} transition={{duration:18,repeat:Infinity,ease:"easeInOut"}}
          className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full blur-3xl opacity-60"
          style={{background:"radial-gradient(circle,#bfdbfe 0%,transparent 70%)"}}/>
        <motion.div animate={{x:[0,-30,0],y:[0,40,0]}} transition={{duration:22,repeat:Infinity,ease:"easeInOut",delay:3}}
          className="absolute top-1/3 -left-40 w-[500px] h-[500px] rounded-full blur-3xl opacity-50"
          style={{background:"radial-gradient(circle,#a7f3d0 0%,transparent 70%)"}}/>
        <motion.div animate={{x:[0,20,0],y:[0,-20,0]}} transition={{duration:15,repeat:Infinity,ease:"easeInOut",delay:6}}
          className="absolute bottom-0 right-1/4 w-[400px] h-[400px] rounded-full blur-3xl opacity-40"
          style={{background:"radial-gradient(circle,#c4b5fd 0%,transparent 70%)"}}/>
      </div>

      {/* ── NAV — morphs on scroll ── */}
      <motion.nav
        initial={{ y:-20, opacity:0 }}
        animate={{ y:0, opacity:1 }}
        transition={{ duration:0.5 }}
        className={`fixed z-50 transition-all duration-500 ${
          scrolled
            ? "top-3 left-4 right-4 bg-white/60 backdrop-blur-2xl border border-white/50 rounded-2xl shadow-lg shadow-slate-900/8"
            : "top-0 left-0 right-0 bg-white/70 backdrop-blur-xl border-b border-slate-100/60"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <img src="/logo.png" alt="InterviewPhodo" className="h-20 w-auto object-contain cursor-pointer hover:opacity-90 transition-opacity" />
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-500">
            {[
              {label:"Features",   id:"features"},
              {label:"Video AI",   id:"video-ai"},
              {label:"Testimonials",id:"testimonials"},
              {label:"Pricing",    id:"pricing"},
            ].map(({label,id}) => (
              <button key={id} onClick={()=>scrollTo(id)}
                className="hover:text-blue-600 transition-colors duration-200 bg-transparent border-0 cursor-pointer">
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="hidden sm:block text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors px-4 py-2">
                Log In
              </button>
            </Link>
            <Link href="/login">
              <button className="text-sm font-bold text-white px-5 py-2.5 rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
                style={{background:"linear-gradient(135deg,#3b6fd4,#2b9fc4)"}}>
                Get Started Free
              </button>
            </Link>
          </div>
        </div>
      </motion.nav>

      {/* ── HERO ── */}
      <section ref={heroRef} className="pt-32 pb-20 px-6 md:pt-40 md:pb-28 relative">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-16">

            {/* left */}
            <motion.div style={{y:heroY, opacity:heroOpacity}} className="flex-1 text-center lg:text-left">

              <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5}}
                className="inline-flex items-center gap-2 border text-sm font-semibold px-4 py-1.5 rounded-full mb-8"
                style={{background:"#eff6ff",borderColor:"#bfdbfe",color:"#1d4ed8"}}>
                <Sparkles className="w-4 h-4" style={{color:"#3b82f6"}}/>
                Now in Early Access — Free to start
                <span className="ml-1 opacity-50">✦</span>
              </motion.div>

              <motion.h1 initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{duration:0.6,delay:0.1}}
                className="text-5xl md:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight text-slate-900 mb-6">
                Crack Your{" "}
                <span className="relative">
                  <span className="bg-clip-text text-transparent"
                    style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#2b9fc4,#10b981)"}}>
                    Placement
                  </span>
                  <motion.span initial={{scaleX:0}} animate={{scaleX:1}}
                    transition={{duration:0.7,delay:0.9,ease:"easeOut"}}
                    className="absolute -bottom-1 left-0 right-0 h-1 rounded-full origin-left"
                    style={{background:"linear-gradient(90deg,#3b6fd4,#10b981)"}}/>
                </span>
                {" "}Interview
                <br/>
                <span>on the First Try</span>
              </motion.h1>

              <motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.25}}
                className="text-lg md:text-xl text-slate-500 leading-relaxed mb-10 max-w-xl mx-auto lg:mx-0">
                India's first <strong className="text-slate-700">video AI agent</strong> mock interviewer — face-to-face practice for TCS, Infosys, Wipro, Zoho and 4 more, with real-time scoring across 7 dimensions.
              </motion.p>

              <motion.div initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.5,delay:0.35}}
                className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mb-10">
                <Link href="/login">
                  <button className="group flex items-center gap-2.5 text-white font-bold text-base px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
                    style={{background:"linear-gradient(135deg,#3b6fd4,#2b9fc4)"}}>
                    Start Practising Free
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200"/>
                  </button>
                </Link>
                <button className="group flex items-center gap-2.5 bg-white border-2 border-slate-200 text-slate-700 font-bold text-base px-8 py-4 rounded-2xl hover:border-blue-200 hover:bg-blue-50 hover:-translate-y-1 transition-all duration-300">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                    <Play className="w-3.5 h-3.5 text-blue-600 ml-0.5"/>
                  </div>
                  Watch 2-min Demo
                </button>
              </motion.div>

              <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.5,delay:0.5}}
                className="flex items-center justify-center lg:justify-start gap-3 text-sm text-slate-400 font-medium">
                <div className="flex -space-x-2">
                  {["AS","PN","RG","KM","VT"].map((init,i)=>(
                    <div key={i} className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[9px] font-bold text-white shadow-sm"
                      style={{background:["#3b6fd4","#10b981","#8b5cf6","#f59e0b","#ef4444"][i]}}>
                      {init}
                    </div>
                  ))}
                </div>
                <span>Early testers from <strong className="text-slate-600">IITs, NITs & VIT</strong> — join the beta</span>
              </motion.div>
            </motion.div>

            {/* right: animated card */}
            <motion.div initial={{opacity:0,x:40}} animate={{opacity:1,x:0}} transition={{duration:0.7,delay:0.3}}
              className="flex-1 w-full max-w-lg">
              <InterviewPreviewCard/>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── COMPANY MARQUEE — logos scroll right→left ── */}
      <section className="py-10 border-y border-slate-100 bg-white">
        <p className="text-center text-xs font-bold text-slate-400 tracking-widest uppercase mb-8">
          Practice for India's top IT companies
        </p>
        <div className="marquee-wrap">
          {/* duplicate the set so the loop is perfectly seamless */}
          <div className="marquee-track">
            {[...COMPANY_LOGOS, ...COMPANY_LOGOS].map(({ name, file, large }, idx) => (
              <div key={idx}
                className="flex items-center justify-center mx-5 px-8 rounded-2xl cursor-default select-none flex-shrink-0 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 bg-white"
                style={{ minWidth: large ? "180px" : "160px", height: "80px" }}>
                <img
                  src={file}
                  alt={name}
                  className="object-contain w-auto"
                  style={{ maxHeight: large ? "56px" : "40px", maxWidth: large ? "160px" : "140px" }}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HONEST STATS ── */}
      <section ref={statsRef} className="py-20 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label:"Companies covered",      value:companies,  suffix:"" },
            { label:"Round types available",  value:rounds,     suffix:"" },
            { label:"Scoring dimensions",     value:dimensions, suffix:"" },
            { label:"Free to start",          value:free,       suffix:"%" },
          ].map((stat,i) => (
            <motion.div key={i} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}}
              viewport={{once:true}} transition={{delay:i*0.1}}>
              <div className="text-4xl md:text-5xl font-black bg-clip-text text-transparent mb-1"
                style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>
                {stat.value}{stat.suffix}
              </div>
              <div className="text-sm font-semibold text-slate-500">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── VIDEO AI DIFFERENTIATOR SECTION ── */}
      <section id="video-ai" className="py-24 px-6"
        style={{background:"linear-gradient(180deg,#f8faff 0%,#f0fdf4 100%)"}}>
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-14">

            {/* left: copy */}
            <div className="flex-1">
              <motion.div initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
                className="inline-flex items-center gap-2 border text-sm font-bold px-4 py-1.5 rounded-full mb-5"
                style={{background:"#eff6ff",borderColor:"#bfdbfe",color:"#1d4ed8"}}>
                <Video className="w-4 h-4"/> India's first Video AI Interviewer
              </motion.div>
              <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
                transition={{delay:0.1}}
                className="text-4xl md:text-5xl font-black text-slate-900 mb-5 leading-tight">
                Not just a voice bot.{" "}
                <span className="bg-clip-text text-transparent"
                  style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>
                  A face-to-face
                </span>{" "}AI interview.
              </motion.h2>
              <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} transition={{delay:0.15}}
                className="text-slate-500 text-lg leading-relaxed mb-8">
                Most interview prep tools are glorified voice recorders. InterviewPhodo puts an AI agent on video — so you practice eye contact, composure, and live presence, not just what you say.
              </motion.p>
              <div className="space-y-4">
                {[
                  { icon:Eye,         color:"#3b6fd4", title:"Eye-contact tracking",     body:"Real-time detection of where you're looking — scored after every turn." },
                  { icon:Activity,    color:"#10b981", title:"Posture Detection",         body:"AI monitors your seated posture and flags slouching or unnatural positions — critical for video interviews." },
                  { icon:Brain,       color:"#8b5cf6", title:"Facial composure scoring", body:"AI reads confidence cues from your on-screen presence." },
                  { icon:Mic,         color:"#f59e0b", title:"Speech + video combined",  body:"Pace, fillers, clarity — all in one session, like the real thing." },
                  { icon:Layers,      color:"#ef4444", title:"Multi-persona panel mode", body:"Simulate a panel of 3 AI interviewers at once for advanced rounds." },
                ].map((item,i)=>(
                  <motion.div key={i} initial={{opacity:0,x:-20}} whileInView={{opacity:1,x:0}}
                    viewport={{once:true}} transition={{delay:i*0.1}}
                    className="flex items-start gap-4 bg-white rounded-2xl border border-slate-100 px-5 py-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                      style={{background:`${item.color}15`}}>
                      <item.icon className="w-5 h-5" style={{color:item.color}}/>
                    </div>
                    <div>
                      <p className="font-black text-slate-800 text-sm mb-0.5">{item.title}</p>
                      <p className="text-slate-500 text-xs leading-relaxed">{item.body}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* right: comparison table */}
            <motion.div initial={{opacity:0,x:30}} whileInView={{opacity:1,x:0}} viewport={{once:true}}
              transition={{delay:0.2}} className="flex-1 w-full max-w-md">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
                <div className="grid grid-cols-3 text-xs font-black uppercase tracking-wide border-b border-slate-100">
                  <div className="px-4 py-3 text-slate-400">Feature</div>
                  <div className="px-4 py-3 text-slate-400 text-center">Voice-only tools</div>
                  <div className="px-4 py-3 text-center text-white font-black"
                    style={{background:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>InterviewPhodo</div>
                </div>
                {[
                  ["AI video agent face","✗","✓"],
                  ["Eye-contact scoring","✗","✓"],
                  ["Posture detection","✗","✓"],
                  ["Real-time score","Partial","✓"],
                  ["Per-turn feedback","✗","✓"],
                  ["Company-specific rounds","✗","✓"],
                  ["Filler word detection","✗","✓"],
                  ["Panel / multi-persona","✗","✓"],
                  ["Free to start","Varies","✓"],
                ].map(([feat,them,us],i)=>(
                  <div key={i} className={`grid grid-cols-3 text-xs border-b border-slate-50 ${i%2===0?"bg-slate-50/40":""}`}>
                    <div className="px-4 py-3 font-semibold text-slate-700">{feat}</div>
                    <div className="px-4 py-3 text-center font-bold text-red-400">{them}</div>
                    <div className="px-4 py-3 text-center font-black text-emerald-600">{us}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="py-24 px-6 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="inline-flex items-center gap-2 border text-sm font-semibold px-4 py-1.5 rounded-full mb-4"
              style={{background:"#f0fdf4",borderColor:"#bbf7d0",color:"#16a34a"}}>
              <Zap className="w-4 h-4"/> Built for placement prep
            </motion.div>
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.1}}
              className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              Everything you need to{" "}
              <span className="bg-clip-text text-transparent"
                style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>
                get the offer
              </span>
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f,i)=>{
              const palettes: Record<string,{icon:string,bg:string,border:string,shadow:string}> = {
                blue:   {icon:"#3b6fd4",bg:"#eff6ff",border:"group-hover:border-blue-200",shadow:"group-hover:shadow-blue-100"},
                emerald:{icon:"#10b981",bg:"#f0fdf4",border:"group-hover:border-emerald-200",shadow:"group-hover:shadow-emerald-100"},
                violet: {icon:"#8b5cf6",bg:"#f5f3ff",border:"group-hover:border-violet-200",shadow:"group-hover:shadow-violet-100"},
              };
              const p = palettes[f.color];
              return (
                <motion.div key={i} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}}
                  viewport={{once:true}} transition={{delay:i*0.12}}
                  className={`group bg-white rounded-2xl border border-slate-200 p-8 shadow-sm hover:shadow-xl ${p.shadow} ${p.border} hover:-translate-y-2 transition-all duration-300 cursor-default`}>
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-6"
                    style={{background:p.bg}}>
                    <f.icon className="w-6 h-6" style={{color:p.icon}}/>
                  </div>
                  <h3 className="text-xl font-black text-slate-900 mb-3">{f.title}</h3>
                  <p className="text-slate-500 leading-relaxed mb-6 text-sm">{f.desc}</p>
                  <ul className="space-y-2">
                    {f.points.map((pt,j)=>(
                      <li key={j} className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0"/>{pt}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── UNIQUE DIFFERENTIATORS ── */}
      <section id="why-us" className="py-24 px-6" style={{ background: "linear-gradient(180deg,#0f172a 0%,#1a2744 50%,#0f172a 100%)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <motion.div initial={{ opacity:0, y:12 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold mb-4 border"
              style={{ background:"rgba(59,111,212,0.15)", borderColor:"rgba(59,111,212,0.4)", color:"#93c5fd" }}>
              <Sparkles className="w-3.5 h-3.5" />
              No other platform offers all of this
            </motion.div>
            <motion.h2 initial={{ opacity:0, y:20 }} whileInView={{ opacity:1, y:0 }} viewport={{ once:true }} transition={{ delay:0.1 }}
              className="text-4xl md:text-5xl font-black text-white mb-3">
              What makes us{" "}
              <span className="bg-clip-text text-transparent"
                style={{ backgroundImage:"linear-gradient(135deg,#60a5fa,#34d399)" }}>
                truly different
              </span>
            </motion.h2>
            <motion.p initial={{ opacity:0 }} whileInView={{ opacity:1 }} viewport={{ once:true }} transition={{ delay:0.2 }}
              className="text-slate-400 max-w-xl mx-auto text-base">
              Built from scratch for Indian campus placements — with features no global tool thought to build.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {UNIQUE_FEATURES.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity:0, y:28 }} whileInView={{ opacity:1, y:0 }}
                viewport={{ once:true }} transition={{ delay: i * 0.07 }}
                className="group relative rounded-2xl border p-6 hover:-translate-y-1 transition-all duration-300 cursor-default"
                style={{ background:"rgba(255,255,255,0.04)", borderColor:"rgba(255,255,255,0.08)" }}
              >
                {/* Badge */}
                {f.badge && (
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold mb-4"
                    style={{ background:`${f.badgeColor}25`, color: f.badgeColor, border:`1px solid ${f.badgeColor}40` }}>
                    {f.badge}
                  </div>
                )}
                {!f.badge && <div className="h-7 mb-4" />}

                {/* Icon */}
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                  style={{ background:"rgba(255,255,255,0.08)" }}>
                  <f.icon className="w-5 h-5 text-slate-300" />
                </div>

                {/* Content */}
                <h3 className="text-base font-black text-white mb-2 leading-snug">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>

                {/* Hover border glow */}
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ boxShadow:"inset 0 0 0 1px rgba(99,179,237,0.25)" }} />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              From zero to offer-ready{" "}
              <span className="bg-clip-text text-transparent"
                style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>in 4 steps</span>
            </motion.h2>
          </div>
          <div className="relative">
            <div className="hidden md:block absolute left-[27px] top-8 bottom-8 w-0.5"
              style={{background:"linear-gradient(to bottom,#bfdbfe,#a7f3d0,#c4b5fd)"}}/>
            <div className="space-y-8">
              {STEPS.map((step,i)=>(
                <motion.div key={i} initial={{opacity:0,x:-30}} whileInView={{opacity:1,x:0}}
                  viewport={{once:true}} transition={{delay:i*0.12}}
                  className="group flex gap-6 items-start">
                  <div className="relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center text-white font-black text-lg shadow-lg shrink-0 group-hover:scale-110 transition-transform duration-300"
                    style={{background:"linear-gradient(135deg,#3b6fd4,#2b9fc4)"}}>
                    {step.num}
                  </div>
                  <div className="flex-1 bg-white rounded-2xl border border-slate-100 p-6 shadow-sm group-hover:shadow-md group-hover:border-blue-100 group-hover:-translate-y-1 transition-all duration-300">
                    <div className="flex items-center gap-2.5 mb-2">
                      <step.icon className="w-5 h-5 text-blue-500"/>
                      <h3 className="text-lg font-black text-slate-900">{step.title}</h3>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed">{step.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section id="testimonials" className="py-24 px-6 bg-slate-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <motion.div initial={{opacity:0,y:10}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="inline-flex items-center gap-2 mb-4">
              {[1,2,3,4,5].map(i=><Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400"/>)}
              <span className="text-slate-500 text-sm font-semibold ml-1">Beta testers love it</span>
            </motion.div>
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.1}}
              className="text-4xl md:text-5xl font-black text-slate-900">
              Students who{" "}
              <span className="bg-clip-text text-transparent"
                style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>cracked it</span>
            </motion.h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t,i)=>(
              <motion.div key={i} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}}
                viewport={{once:true}} transition={{delay:i*0.12}}
                className="group bg-white rounded-2xl border border-slate-200 p-7 shadow-sm hover:shadow-xl hover:border-blue-100 hover:-translate-y-2 transition-all duration-300">
                <div className="flex items-start justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${t.grad} flex items-center justify-center text-white text-sm font-black shadow-md`}>
                      {t.avatar}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 text-sm">{t.name}</p>
                      <p className="text-xs text-slate-400 font-medium">{t.college}</p>
                    </div>
                  </div>
                  <div className="flex">{[1,2,3,4,5].map(i=><Star key={i} className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400"/>)}</div>
                </div>
                <blockquote className="text-slate-600 text-sm leading-relaxed mb-5 italic">"{t.quote}"</blockquote>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full border"
                    style={{background:"#f0fdf4",color:"#16a34a",borderColor:"#bbf7d0"}}>✓ {t.company}</span>
                  <div className="flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-400"/>
                    <span className="text-xs text-slate-400 font-semibold">
                      Score: <strong className="text-blue-600">{t.score}</strong>/100
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="text-4xl md:text-5xl font-black text-slate-900 mb-4">
              Simple, honest{" "}
              <span className="bg-clip-text text-transparent"
                style={{backgroundImage:"linear-gradient(135deg,#3b6fd4,#10b981)"}}>pricing</span>
            </motion.h2>
            <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} transition={{delay:0.1}}
              className="text-slate-500 text-lg">Start free. No credit card required.</motion.p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 items-start">
            {PLANS.map((plan,i)=>(
              <motion.div key={i} initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}}
                viewport={{once:true}} transition={{delay:i*0.1}}
                className={`relative rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-1 ${
                  plan.highlight?"border-transparent shadow-2xl text-white":"bg-white border-slate-200 shadow-sm hover:shadow-md hover:border-blue-100"
                }`}
                style={plan.highlight?{background:"linear-gradient(135deg,#3b6fd4 0%,#2b9fc4 60%,#10b981 100%)"}:{}}>
                {plan.badge && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-xs font-black px-4 py-1 rounded-full shadow-md text-white"
                    style={{background:"linear-gradient(135deg,#10b981,#059669)"}}>
                    {plan.badge}
                  </span>
                )}
                <h3 className={`font-black text-lg mb-1 ${plan.highlight?"text-white/80":"text-slate-900"}`}>{plan.name}</h3>
                <div className="mb-1">
                  <span className={`text-4xl font-black ${plan.highlight?"text-white":"text-slate-900"}`}>{plan.price}</span>
                  {plan.price!=="Free"&&<span className={`text-sm ml-1 ${plan.highlight?"text-white/60":"text-slate-400"}`}>{plan.sub}</span>}
                </div>
                <p className={`text-sm mb-6 ${plan.highlight?"text-white/60":"text-slate-400"}`}>{plan.sub}</p>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((f,j)=>(
                    <li key={j} className={`flex items-center gap-2.5 text-sm font-semibold ${plan.highlight?"text-white/90":"text-slate-600"}`}>
                      <CheckCircle2 className={`w-4 h-4 shrink-0 ${plan.highlight?"text-emerald-200":"text-emerald-500"}`}/>{f}
                    </li>
                  ))}
                </ul>
                <Link href="/login">
                  <button className={`w-full py-3.5 rounded-xl font-black text-sm transition-all duration-200 ${
                    plan.highlight?"bg-white text-blue-700 hover:bg-blue-50 shadow-md":"text-white shadow-md hover:shadow-lg"
                  }`}
                  style={plan.highlight?{}:{background:"linear-gradient(135deg,#3b6fd4,#2b9fc4)"}}>
                    {plan.cta} <ChevronRight className="inline w-4 h-4"/>
                  </button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BIG CTA CARD — blue→green gradient (from the reference image) ── */}
      <section className="px-6 mb-16">
        <motion.div initial={{opacity:0,y:30}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
          className="max-w-5xl mx-auto rounded-3xl overflow-hidden relative"
          style={{background:"linear-gradient(135deg,#4A7FD4 0%,#3B9BC5 45%,#2BC4A0 100%)"}}>

          {/* subtle texture overlay */}
          <div className="absolute inset-0 pointer-events-none"
            style={{background:"radial-gradient(ellipse at 80% 20%,rgba(255,255,255,0.12) 0%,transparent 60%)"}}/>

          <div className="relative z-10 py-16 px-8 md:px-16 text-center">
            <motion.p initial={{opacity:0,y:10}} whileInView={{opacity:1,y:0}} viewport={{once:true}}
              className="text-white/80 text-sm font-bold tracking-widest uppercase mb-4">
              Your next interview deserves a rehearsal.
            </motion.p>
            <motion.h2 initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.1}}
              className="text-3xl md:text-5xl font-black text-white leading-tight mb-5">
              Make your mistakes here,<br/>not in front of HR.
            </motion.h2>
            <motion.p initial={{opacity:0}} whileInView={{opacity:1}} viewport={{once:true}} transition={{delay:0.15}}
              className="text-white/75 text-base md:text-lg mb-10 max-w-xl mx-auto">
              Free to start. Real AI video interviewer. Honest feedback. No credit card.
            </motion.p>
            <motion.div initial={{opacity:0,y:10}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:0.2}}
              className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/login">
                <button className="group flex items-center gap-2.5 bg-white font-black text-base px-10 py-4 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300"
                  style={{color:"#2b6cb0"}}>
                  Start free
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform"/>
                </button>
              </Link>
              <div className="flex items-center gap-2 text-white/70 text-sm font-semibold">
                <Shield className="w-4 h-4"/><span>No card · Cancel anytime · 3 free sessions</span>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="py-12 px-6 border-t border-slate-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <Link href="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <img src="/logo.png" alt="InterviewPhodo" className="h-18 w-auto object-contain cursor-pointer hover:opacity-80 transition-opacity" />
          </Link>
          <p className="text-sm text-slate-400 font-medium">
            © {new Date().getFullYear()} InterviewPhodo · Built for BTech placements across India
          </p>
          <div className="flex items-center gap-6 text-sm text-slate-400 font-semibold">
            <button onClick={()=>scrollTo("features")} className="hover:text-slate-600 transition-colors bg-transparent border-0 cursor-pointer">Features</button>
            <button onClick={()=>scrollTo("pricing")} className="hover:text-slate-600 transition-colors bg-transparent border-0 cursor-pointer">Pricing</button>
            <Link href="/login"><span className="hover:text-slate-600 transition-colors cursor-pointer">Sign In</span></Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
