import { DarkTheme, DefaultTheme, type ErrorBoundaryProps, Stack, ThemeProvider } from 'expo-router';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { DataProvider } from '@/core/data';
import { useAppTexts, useFollowPhoneLanguage } from '@/core/i18n';
import { reportError } from '@/core/observability';
import { Message, Screen } from '@/core/ui';

export default function RootLayout() {
  useFollowPhoneLanguage();
  const dark = useColorScheme() === 'dark';
  return (
    <DataProvider>
      <ThemeProvider value={dark ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </DataProvider>
  );
}

/** Shown instead of a crash when a screen throws. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  const t = useAppTexts();
  useEffect(() => reportError(error, { where: 'screen' }), [error]);
  return (
    <Screen title={t('errorTitle')}>
      <Message title={t('errorBody')} action={{ label: t('retry'), onPress: () => void retry() }} />
    </Screen>
  );
}
