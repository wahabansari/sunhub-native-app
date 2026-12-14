import { usePathname } from 'expo-router';
import { useCallback } from 'react';

import { useSignInGate } from '@/contexts/sign-in-gate/sign-in-gate-context';
import { useAuth } from '@/hooks/use-auth';

/**
 * Gate for actions that need an account. Signed-in users run `onAllowed`; a guest sees the
 * "sign in to continue" prompt with `message`, and comes back to this screen after signing in.
 */
export function useRequireAuth() {
  const pathname = usePathname();
  const { state } = useAuth();
  const { ask } = useSignInGate();
  const isSignedIn = state.status === 'authenticated';

  return useCallback(
    (message: string, onAllowed: () => void) => {
      if (isSignedIn) onAllowed();
      else ask(message, pathname);
    },
    [ask, isSignedIn, pathname],
  );
}
