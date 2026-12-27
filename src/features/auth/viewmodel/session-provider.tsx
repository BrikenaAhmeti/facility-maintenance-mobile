import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { usePreferences } from '@/features/settings/viewmodel/preferences-provider';
import { ApiError } from '@/model/api-client';
import { identityApi } from '../model/identity-api';
import type { LoginIssue, Session, User } from '../model/session';

type ActiveSession = Session & { id: number };
type ProfileIssue = 'network' | 'timeout' | 'unavailable';

type SessionContext = {
  user: User | null;
  profileIssue?: ProfileIssue;
  refreshingProfile: boolean;
  retryProfile: () => void;
  signIn: (email: string, password: string) => Promise<LoginIssue | undefined>;
  signOut: () => void;
};

const Context = createContext<SessionContext | null>(null);
const profileKey = (sessionId: number | null) => ['identity', 'profile', sessionId] as const;

const getProfileIssue = (error: Error | null): ProfileIssue | undefined => {
  if (!error) return;
  if (error instanceof ApiError && (error.kind === 'network' || error.kind === 'timeout')) {
    return error.kind;
  }
  return 'unavailable';
};

export const SessionProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<ActiveSession | null>(null);
  const nextSessionId = useRef(0);
  const {
    preferences: { language },
  } = usePreferences();
  const queryClient = useQueryClient();
  const profile = useQuery({
    queryKey: profileKey(session?.id ?? null),
    queryFn: session
      ? ({ signal }) => identityApi.getProfile(session.accessToken, language, signal)
      : skipToken,
    networkMode: 'always',
  });
  const denied =
    profile.error instanceof ApiError &&
    (profile.error.statusCode === 401 || profile.error.statusCode === 403);

  useEffect(() => {
    if (!session) return;
    const expire = () => {
      setSession((current) => (current === session ? null : current));
      queryClient.removeQueries({ queryKey: profileKey(session.id) });
    };
    if (denied) {
      expire();
      return;
    }
    const timer = setTimeout(expire, Math.max(0, session.expiresAt - Date.now()));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active' && Date.now() >= session.expiresAt) expire();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [denied, queryClient, session]);

  const signIn = async (email: string, password: string) => {
    const result = await identityApi.signIn(email, password, language);
    if ('issue' in result) return result.issue;
    const id = ++nextSessionId.current;
    queryClient.setQueryData(profileKey(id), result.session.user);
    setSession({ ...result.session, id });
  };

  const signOut = () => {
    setSession(null);
    if (session) {
      queryClient.removeQueries({ queryKey: profileKey(session.id) });
      void identityApi.signOut(session.refreshToken, language).catch(() => undefined);
    }
  };

  return (
    <Context.Provider
      value={{
        user: session && !denied ? (profile.data ?? session.user) : null,
        profileIssue: getProfileIssue(profile.error),
        refreshingProfile: profile.isFetching,
        retryProfile: () => void profile.refetch(),
        signIn,
        signOut,
      }}
    >
      {children}
    </Context.Provider>
  );
};

export const useSession = () => {
  const context = useContext(Context);
  if (!context) throw new Error('SessionProvider is missing');
  return context;
};
