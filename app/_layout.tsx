import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { Stack, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Toast } from '../src/components/Toast';
import { rescheduleReminders } from '../src/notifications';
import { useForge } from '../src/store';
import { startSync } from '../src/sync';
import { colors, fontAssets } from '../src/theme';

// Keep the splash visible until fonts and local data are ready.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const ready = useForge((s) => s.ready);
  const init = useForge((s) => s.init);
  const router = useRouter();
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    init();
  }, [init]);

  // Once local data is loaded: start sync triggers and refresh reminders.
  useEffect(() => {
    if (!ready) return;
    const stop = startSync();
    rescheduleReminders();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') rescheduleReminders();
    });
    return () => {
      stop();
      sub.remove();
    };
  }, [ready]);

  const uiReady = ready && (fontsLoaded || !!fontError);

  useEffect(() => {
    if (uiReady) SplashScreen.hideAsync().catch(() => {});
  }, [uiReady]);

  // Tapping the reminder opens the night check-in.
  useEffect(() => {
    if (!uiReady || !lastResponse) return;
    const url = lastResponse.notification.request.content.data?.url;
    if (url === '/checkin') {
      router.push('/checkin');
      Notifications.clearLastNotificationResponse();
    }
  }, [uiReady, lastResponse, router]);

  if (!uiReady) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <View style={{ flex: 1, backgroundColor: colors.ivory }}>
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ivory } }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="countdown" options={{ animation: 'fade' }} />
          <Stack.Screen name="checkin" options={{ animation: 'slide_from_bottom', presentation: 'fullScreenModal' }} />
        </Stack>
        <Toast />
      </View>
    </SafeAreaProvider>
  );
}
