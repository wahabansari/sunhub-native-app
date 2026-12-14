import { createContext, useContext } from 'react';

export type SignInGate = {
  /**
   * Asks a guest to sign in, saying what for. After signing in they land on `redirect`, the screen
   * they were on.
   */
  ask: (message: string, redirect: string) => void;
};

export const SignInGateContext = createContext<SignInGate | null>(null);

export function useSignInGate(): SignInGate {
  const context = useContext(SignInGateContext);
  if (!context) throw new Error('useSignInGate must be used within AccountPrompts.');
  return context;
}
