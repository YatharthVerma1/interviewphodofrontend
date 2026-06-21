import { createContext, useContext, useEffect, useState } from "react";
import type { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  configured: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null, session: null, loading: true, signOut: async () => {}, configured: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    (async () => {
      try {
        const { createClient } = await import("@/lib/supabase");
        const supabase = createClient();
        setConfigured(true);
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        setUser(session?.user ?? null);
        setLoading(false);
        const { data } = supabase.auth.onAuthStateChange((_e, sess) => {
          setSession(sess);
          setUser(sess?.user ?? null);
        });
        unsubscribe = data.subscription.unsubscribe;
      } catch {
        setConfigured(false);
        setLoading(false);
      }
    })();
    return () => { unsubscribe?.(); };
  }, []);

  const signOut = async () => {
    try {
      const { createClient } = await import("@/lib/supabase");
      await createClient().auth.signOut();
    } catch { /* ignore */ }
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut, configured }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
