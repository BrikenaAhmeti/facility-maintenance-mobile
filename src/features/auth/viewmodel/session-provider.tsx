import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import { identityApi } from '../api/identity-api';
import type { LoginIssue, Session, User } from '../model/session';

type SessionContext = {
  user: User | null;
  signIn: (email: string, password: string) => Promise<LoginIssue | undefined>;
  signOut: () => void;
};

const Context = createContext<SessionContext | null>(null);

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const { preferences } = usePreferences();

  useEffect(() => {
    if (!session) return;
    const expire = () => setSession((current) => (current === session ? null : current));
    const timer = setTimeout(expire, Math.max(0, session.expiresAt - Date.now()));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() >= session.expiresAt) expire();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [session]);

  const signIn = async (email: string, password: string) => {
    const result = await identityApi.signIn(email, password, preferences.language);
    if ('issue' in result) return result.issue;
    setSession(result.session);
  };

  const signOut = () => {
    setSession(null);
    if (session) {
      void identityApi.signOut(session.refreshToken, preferences.language).catch(() => undefined);
    }
  };

  return (
    <Context.Provider value={{ user: session?.user ?? null, signIn, signOut }}>
      {children}
    </Context.Provider>
  );
};

export const useSession = () => {
  const context = useContext(Context);
  if (!context) throw new Error('SessionProvider is missing');
  return context;
};
