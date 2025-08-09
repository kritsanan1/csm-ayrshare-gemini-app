import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useCallback } from 'react';
import 'react-native-reanimated/lib/reanimated2/core/Animated';

import { useColorScheme } from '@/hooks/useColorScheme';
import { ThemeProvider as CustomThemeProvider } from '@/components/ThemeProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { analyzeBundleSize, cleanupMemory } from '@/utils/performance';
import { logger, validateEnvVars } from '@/utils/debugUtils';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  const initializeApp = useCallback(async () => {
    if (loaded) {
      // Validate environment variables
      validateEnvVars();

      // Analyze bundle size in development
      analyzeBundleSize();

      await SplashScreen.hideAsync();
      logger.info('App initialized successfully');
    }
  }, [loaded]);

  useEffect(() => {
    initializeApp();
  }, [initializeApp]);

  // Cleanup on app background/foreground
  useEffect(() => {
    const interval = setInterval(() => {
      if (__DEV__) {
        cleanupMemory();
      }
    }, 60000); // Every minute in development

    return () => clearInterval(interval);
  }, []);


  if (!loaded) {
    return null;
  }

  const handleError = (error: Error, errorInfo: any) => {
    logger.error('App-level error caught:', error);
    // In production, you might want to send this to a crash reporting service
  };

  return (
    <ErrorBoundary onError={handleError}>
      <CustomThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </CustomThemeProvider>
    </ErrorBoundary>
  );
}