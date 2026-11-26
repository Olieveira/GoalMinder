import React, { useEffect } from 'react';
import {
  useFonts,
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_700Bold,
} from '@expo-google-fonts/roboto';

import * as SplashScreen from 'expo-splash-screen';
import { ThemeProvider } from 'styled-components/native';
import THEME from './src/theme';
import { Routes } from './src/routes';
import DataError from './src/components/DataError';
import { appStore } from './src/state/store';
import { useStoreState } from './src/hooks/useAppData';

SplashScreen.preventAutoHideAsync(); //tela de carregamento
appStore.load(); // le (e migra, na primeira vez) os dados gravados

export default function App() {
  const [fontsLoaded] = useFonts({
    Roboto_400Regular,
    Roboto_500Medium,
    Roboto_700Bold,
  });
  const { status, error } = useStoreState();
  const ready = fontsLoaded && (status === 'ready' || status === 'error');

  useEffect(() => {
    if (ready) SplashScreen.hideAsync(); //esconde a tela de carregamento
  }, [ready]);

  if (!ready) {
    return null;
  }

  if (status === 'error') {
    return <DataError error={error} />;
  }

  return (
    <ThemeProvider theme={THEME}>
      <Routes />
    </ThemeProvider>
  );
}
