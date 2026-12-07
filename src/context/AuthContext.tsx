import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export const TERMS_VERSION = '1.0';

export interface Profile { id: string; nombre: string; terms_accepted: boolean }

interface AuthCtx {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (nombre: string, email: string, password: string) => Promise<string | null>;
  acceptTerms: () => Promise<string | null>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx>(null as unknown as AuthCtx);
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setLoading(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('profiles').select('id,nombre,terms_accepted').eq('id', session.user.id).single()
      .then(({ data }) => setProfile(data as Profile | null));
  }, [session]);

  const signIn: AuthCtx['signIn'] = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return error ? 'Correo o contraseña incorrectos.' : null;
  };

  const signUp: AuthCtx['signUp'] = async (nombre, email, password) => {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { nombre, terms_accepted: true, terms_version: TERMS_VERSION } },
    });
    return error ? error.message : null;
  };

  const acceptTerms: AuthCtx['acceptTerms'] = async () => {
    if (!session) return 'Sin sesión.';
    const { error } = await supabase.from('profiles').update({
      terms_accepted: true, terms_accepted_at: new Date().toISOString(), terms_version: TERMS_VERSION,
    }).eq('id', session.user.id);
    if (error) return error.message;
    setProfile(p => (p ? { ...p, terms_accepted: true } : p));
    return null;
  };

  const signOut = async () => { await supabase.auth.signOut(); };

  return (
    <Ctx.Provider value={{ session, profile, loading, signIn, signUp, acceptTerms, signOut }}>
      {children}
    </Ctx.Provider>
  );
}
