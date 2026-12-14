import '../../global.css';

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { useFonts } from 'expo-font';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Stack, usePathname } from 'expo-router';
import { hideAsync, preventAutoHideAsync, setOptions } from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { LogBox } from 'react-native';

import { AccountPrompts } from '@/components/auth/account-prompts';
import { AnimatedSplash } from '@/components/splash/animated-splash';
import { AppReadyContext } from '@/contexts/app-ready/app-ready-context';
import { AppProviders } from '@/providers/app-providers';
import { logger } from '@/services/logging';

// ImageBackground is used internally by a bundled dependency on this SDK version.
// The warning is harmless and unfixable without patching the package.
LogBox.ignoreLogs(['ImageBackground is deprecated']);

// Keep the native splash up until the animated splash has taken over, so there is no white flash.
preventAutoHideAsync().catch((error: unknown) => {
  logger.warn('Could not hold the native splash screen', {
    message: error instanceof Error ? error.message : 'unknown error',
  });
});
// Expo Go cannot customise the splash screen; development and release builds can.
if (Constants.executionEnvironment !== ExecutionEnvironment.StoreClient) {
  setOptions({ duration: 250, fade: true });
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Poppins_500Medium,
    Poppins_600SemiBold,
  });
  const [homeReady, setHomeReady] = useState(false);
  const [homeActive, setHomeActive] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  // A link straight to another page never mounts home, so there is nothing to wait for.
  const openedElsewhere = usePathname() !== '/';

  const reportHomeReady = useCallback(() => setHomeReady(true), []);
  const handleExitStart = useCallback(() => setHomeActive(true), []);
  const handleSplashDone = useCallback(() => setSplashDone(true), []);
  const handleSplashShown = useCallback(() => {
    hideAsync().catch((error: unknown) => {
      logger.warn('Could not hide the native splash screen', {
        message: error instanceof Error ? error.message : 'unknown error',
      });
    });
  }, []);
  const readyValue = useMemo(
    () => ({ homeActive, reportHomeReady }),
    [homeActive, reportHomeReady],
  );

  if (!fontsLoaded) return null;

  return (
    <AppProviders>
      <StatusBar style="dark" />
      <AppReadyContext.Provider value={readyValue}>
        <AccountPrompts>
          <Stack
            screenOptions={{
              headerShown: false,
              // Screens underneath stop re-rendering while another screen is on top of them.
              freezeOnBlur: true,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: '#FFFFFF' },
            }}
          >
            {/* Sign-in and search open over the current page rather than beside it. */}
            <Stack.Screen name="login" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="register" options={{ animation: 'fade_from_bottom' }} />
            <Stack.Screen name="search" options={{ animation: 'fade' }} />
            <Stack.Screen name="order-confirmation" options={{ animation: 'fade' }} />
          </Stack>
        </AccountPrompts>
      </AppReadyContext.Provider>
      {splashDone ? null : (
        <AnimatedSplash
          canExit={homeReady || openedElsewhere}
          onShown={handleSplashShown}
          onExitStart={handleExitStart}
          onDone={handleSplashDone}
        />
      )}
    </AppProviders>
  );
}
