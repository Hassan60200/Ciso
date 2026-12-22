import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { CisoColors as C } from '@/constants/ciso';
import { SalonProvider } from '@/state/salon';
import { SessionProvider } from '@/state/session';

SplashScreen.preventAutoHideAsync();

/** Racine : la partie client (onglets clients) et l'espace salon (onglets admin). */
export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <SessionProvider>
      <SalonProvider>
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <AnimatedSplashOverlay />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: C.background },
            }}>
            <Stack.Screen name="(client)" />
            <Stack.Screen name="admin" options={{ animation: 'fade' }} />
          </Stack>
        </ThemeProvider>
      </SalonProvider>
    </SessionProvider>
  );
}
