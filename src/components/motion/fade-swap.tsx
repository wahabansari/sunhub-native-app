import type { ReactNode } from 'react';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

const DURATION_MS = 220;
/** Respects the system "reduce motion" setting. */
const ENTERING = FadeIn.duration(DURATION_MS).reduceMotion(ReduceMotion.System);

/**
 * Fades content in as it replaces a skeleton or another view, so it does not pop into place.
 * Screen-to-screen movement is handled by the navigator.
 */
export function FadeSwap({ children }: { children: ReactNode }) {
  return (
    <Animated.View entering={ENTERING} style={{ flex: 1 }}>
      {children}
    </Animated.View>
  );
}
