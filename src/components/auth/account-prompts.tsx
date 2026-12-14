import { usePathname, useRouter, type Href } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { ActionSheet } from '@/components/feedback/action-sheet';
import { SignInGateContext } from '@/contexts/sign-in-gate/sign-in-gate-context';
import { useAuth } from '@/hooks/use-auth';
import { onSessionExpired } from '@/services/auth/session-events';

const GATE_POINTS = [
  'Chat anonymously with sellers',
  'Make offers at your price per watt',
  'Save products and track orders',
] as const;

type GateRequest = { message: string; redirect: string };

/**
 * The two account prompts that can appear over any screen: "sign in to continue" when a guest
 * taps something that needs an account, and "session expired" when the server signs someone out.
 */
export function AccountPrompts({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useAuth();
  const [gate, setGate] = useState<GateRequest | null>(null);
  const [expired, setExpired] = useState(false);
  const status = useRef(state.status);

  useEffect(() => {
    status.current = state.status;
  }, [state.status]);

  useEffect(
    () =>
      onSessionExpired(() => {
        if (status.current === 'authenticated') setExpired(true);
      }),
    [],
  );

  const api = useMemo(
    () => ({ ask: (message: string, redirect: string) => setGate({ message, redirect }) }),
    [],
  );

  const go = (href: Href) => {
    setGate(null);
    setExpired(false);
    router.push(href);
  };
  const signInTo = (redirect?: string): Href => ({
    pathname: '/login',
    params: redirect ? { redirect } : {},
  });
  // An account page sends an expired user to the login screen by itself; don't stack a second one.
  const signInAgain = () => (pathname === '/login' ? setExpired(false) : go(signInTo()));
  const stayGuest = () => {
    setExpired(false);
    if (pathname === '/login') router.replace('/');
  };

  return (
    <SignInGateContext.Provider value={api}>
      {children}
      <ActionSheet
        visible={gate !== null}
        title="Sign in to continue"
        message={gate?.message ?? ''}
        points={GATE_POINTS}
        onClose={() => setGate(null)}
        actions={[
          { label: 'Sign in', variant: 'primary', onPress: () => go(signInTo(gate?.redirect)) },
          { label: 'Create account', variant: 'outline', onPress: () => go('/register') },
          { label: 'Maybe later', variant: 'link', onPress: () => setGate(null) },
        ]}
      />
      <ActionSheet
        visible={expired}
        title="Session expired"
        message="For your security you were signed out. Sign in again to pick up where you left off."
        points={['Your cart and open offers are safe']}
        onClose={() => setExpired(false)}
        actions={[
          { label: 'Sign in again', variant: 'primary', onPress: signInAgain },
          { label: 'Continue as guest', variant: 'link', onPress: stayGuest },
        ]}
      />
    </SignInGateContext.Provider>
  );
}
