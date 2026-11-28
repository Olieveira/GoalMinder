import {
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_700Bold,
  useFonts,
} from '@expo-google-fonts/roboto';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ThemeProvider } from 'styled-components/native';

import DataError from '../src/components/DataError';
import { useStoreState } from '../src/hooks/useAppData';
import { appStore } from '../src/state/store';
import THEME from '../src/theme';

// Segura a splash ate as fontes e os dados estarem prontos.
SplashScreen.preventAutoHideAsync();
// Le (e migra, na primeira vez) os dados gravados.
appStore.load();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
  });
  const { status, error } = useStoreState();
  // Erro de fonte nao trava o app: segue com a fonte do sistema.
  const ready = (fontsLoaded || fontError !== null) && (status === 'ready' || status === 'error');

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  if (status === 'error') return <DataError error={error} />;

  return (
    <ThemeProvider theme={THEME}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        {/* Formularios abrem como modal por cima das abas. */}
        <Stack.Screen name="goal/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="goal/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="habit/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="habit/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="backup" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
