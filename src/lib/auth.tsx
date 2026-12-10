import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Navigate, useLocation } from 'react-router-dom';
import { supabase } from './supabase';

type Profile = { id: string; display_name: string; role: 'user' | 'instructor' | 'admin'; is_blocked: boolean; welcome_sent_at: string | null };

type AuthState = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  updateDisplayName: (name: string) => Promise<boolean>;
};

const AuthContext = createContext<AuthState>({
  session: null,
  profile: null,
  loading: true,
  signOut: async () => {},
  updateDisplayName: async () => false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (!data.session) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (!s) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // טעינת הפרופיל (כולל התפקיד) בכל פעם שהמשתמש משתנה
  useEffect(() => {
    const userId = session?.user.id;
    if (!userId) return;
    let cancelled = false;
    setLoading(true);
    supabase
      .from('profiles')
      .select('id, display_name, role, is_blocked, welcome_sent_at')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) console.error('שגיאה בטעינת הפרופיל', error.message);
        const prof = (data as Profile) ?? null;
        setProfile(prof);
        setLoading(false);
        // מייל ברוכים הבאים: פעם אחת, אחרי אישור המייל. השרת בודק ומונע כפילות.
        if (prof && !prof.welcome_sent_at && session?.user.email_confirmed_at) {
          const key = `welcome-tried-${prof.id}`;
          let tried = false;
          try { tried = sessionStorage.getItem(key) === '1'; sessionStorage.setItem(key, '1'); } catch { /* ignore */ }
          if (!tried) supabase.functions.invoke('welcome-email').catch(() => {});
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session?.user.id]);

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateDisplayName = async (name: string) => {
    if (!profile) return false;
    const { error } = await supabase.from('profiles').update({ display_name: name }).eq('id', profile.id);
    if (error) {
      console.error(error.message);
      return false;
    }
    setProfile({ ...profile, display_name: name });
    return true;
  };

  return <AuthContext.Provider value={{ session, profile, loading, signOut, updateDisplayName }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

function Loading() {
  return (
    <section className="container page" aria-busy="true">
      <p className="muted">טוען...</p>
    </section>
  );
}

// עמוד שדורש כניסה
export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

// עמוד שדורש תפקיד מנהל. ההגנה האמיתית היא כללי ההרשאה במסד הנתונים;
// הבדיקה כאן רק מסתירה את הממשק ממי שאינו מנהל.
export function RequireAdmin({ children }: { children: ReactNode }) {
  const { session, profile, loading } = useAuth();
  if (loading) return <Loading />;
  if (!session) return <Navigate to="/login" replace />;
  if (profile?.role !== 'admin') {
    return (
      <section className="container page">
        <h1>אין הרשאה</h1>
        <p className="muted">העמוד הזה זמין למנהלי הפורטל בלבד.</p>
      </section>
    );
  }
  return <>{children}</>;
}
