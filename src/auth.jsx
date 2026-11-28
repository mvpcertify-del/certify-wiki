import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from './lib/supabase.js';

// One account for Certify.cx(TM) and Certify.wiki(TM). The profile row carries the role; the database (row-level
// security) decides what that role may read, so this file only reflects it on screen.
const Ctx = createContext(null);
export const ACADEMY_ROLES = ['referral', 'consultancy', 'super_admin'];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileReady, setProfileReady] = useState(false);
  const [loading, setLoading] = useState(Boolean(supabase));

  const loadProfile = useCallback(async (s) => {
    if (!s) { setProfile(null); setProfileReady(true); return; }
    setProfileReady(false);
    const { data } = await supabase.from('profiles').select('id,email,full_name,role,approval_status').eq('id', s.user.id).maybeSingle();
    setProfile(data || null);
    setProfileReady(true);
  }, []);

  useEffect(() => {
    if (!supabase) return undefined;
    let alive = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!alive) return;
      setSession(data.session);
      await loadProfile(data.session);
      if (alive) setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      // Defer: calling Supabase inside this callback can deadlock the client.
      setTimeout(() => loadProfile(s), 0);
    });
    return () => { alive = false; sub.subscription.unsubscribe(); };
  }, [loadProfile]);

  const value = {
    loading,
    profileReady,
    session,
    profile,
    isAcademyUser: Boolean(profile && ACADEMY_ROLES.includes(profile.role)),
    signInPassword: (email, password) => supabase.auth.signInWithPassword({ email, password }),
    // shouldCreateUser:false: accounts are only created by registering on Certify.cx(TM).
    sendCode: (email) => supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } }),
    verifyCode: (email, token) => supabase.auth.verifyOtp({ email, token, type: 'email' }),
    signOut: () => supabase.auth.signOut(),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
