import { Link, useLocation } from "wouter";
import { useState } from "react";
import { LayoutDashboard, PlayCircle, FileText, BarChart3, LogOut, Sun, Moon, ChevronRight, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeProvider, useTheme } from "@/components/ThemeProvider";

const NAV_ITEMS = [
  { label: "Dashboard",   href: "/dashboard", icon: LayoutDashboard },
  { label: "Practice",    href: "/practice",  icon: PlayCircle },
  { label: "My Reports",  href: "/reports",   icon: FileText },
  { label: "Progress",    href: "/progress",  icon: BarChart3 },
];

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200
        text-white/60 hover:text-white hover:bg-white/10"
    >
      {theme === "dark"
        ? <Sun className="w-4 h-4 text-yellow-300" />
        : <Moon className="w-4 h-4 text-blue-200" />}
      {theme === "dark" ? "Light Mode" : "Dark Mode"}
    </button>
  );
}

function LogoutConfirmDialog({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
        onClick={onCancel}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.93, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.93, y: 16 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl p-6 max-w-xs w-full mx-4 border border-slate-100 dark:border-slate-700"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-500" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 dark:text-white text-base">Sign out?</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">You'll need to sign in again.</p>
            </div>
          </div>
          <div className="flex gap-2.5 mt-5">
            <button
              onClick={onCancel}
              className="flex-1 py-2.5 rounded-xl border-2 border-slate-200 dark:border-slate-600 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-2.5 rounded-xl text-sm font-black text-white transition-all hover:shadow-md active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg,#ef4444,#dc2626)" }}
            >
              Sign Out
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function Sidebar() {
  const [location] = useLocation();
  const { user, signOut } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const initials = user?.email?.charAt(0).toUpperCase() || "U";
  const emailShort = user?.email || "";

  const handleSignOut = async () => {
    setShowLogoutConfirm(false);
    await signOut();
  };

  return (
    <>
      <div
        className="w-64 h-screen flex flex-col fixed left-0 top-0 z-30"
        style={{ background: "linear-gradient(180deg,#0f2460 0%,#1a3a8a 40%,#0b6b6b 80%,#065f46 100%)" }}
      >
        {/* Logo */}
        <div className="px-4 pt-1 pb-0">
          <Link href="/dashboard" className="flex items-center gap-2.5 group">
            <img
              src="/logo.png"
              alt="InterviewPhodo"
              className="h-24 w-auto object-contain brightness-0 invert opacity-95 group-hover:opacity-100 transition-opacity"
            />
          </Link>
        </div>

        {/* Divider */}
        <div className="mx-5 h-px bg-white/10 mb-1" />

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href}>
                <motion.div
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.15 }}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${
                    isActive
                      ? "bg-white/15 text-white shadow-sm backdrop-blur-sm"
                      : "text-white/60 hover:text-white hover:bg-white/10"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isActive ? (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{ background: "linear-gradient(135deg,#3b82f6,#10b981)" }}>
                        <item.icon className="w-3.5 h-3.5 text-white" />
                      </div>
                    ) : (
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/10 group-hover:bg-white/15 transition-colors">
                        <item.icon className="w-3.5 h-3.5" />
                      </div>
                    )}
                    {item.label}
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-white/40" />}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className="px-3 pb-5 space-y-1">
          <div className="mx-2 h-px bg-white/10 mb-3" />

          <ThemeToggle />

          {/* User card */}
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/8">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white shrink-0"
              style={{ background: "linear-gradient(135deg,#3b82f6,#10b981)" }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{emailShort}</p>
              <p className="text-xs text-white/40">Free Plan</p>
            </div>
          </div>

          {/* Sign out */}
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-white/50 hover:text-red-300 hover:bg-white/8 transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>

      {showLogoutConfirm && (
        <LogoutConfirmDialog
          onConfirm={handleSignOut}
          onCancel={() => setShowLogoutConfirm(false)}
        />
      )}
    </>
  );
}

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[#f5f2ed] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-300">
        <Sidebar />
        <main className="flex-1 ml-64 min-h-screen overflow-y-auto">
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>
    </ThemeProvider>
  );
}
