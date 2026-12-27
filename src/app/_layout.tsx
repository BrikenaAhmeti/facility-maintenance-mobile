import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getHomeRoute, workspaces } from '@/features/auth/model/access';
import { SessionProvider, useSession } from '@/features/auth/viewmodel/session-provider';
import {
  PreferencesProvider,
  usePreferences,
} from '@/features/settings/viewmodel/preferences-provider';
import { QueryProvider } from '@/viewmodel/query-provider';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const RootNavigator = () => {
  const { user } = useSession();
  const { colorMode, palette, ready } = usePreferences();
  const [fontsLoaded, fontError] = useFonts({
    EBGaramond: require('../../assets/fonts/eb-garamond-semibold.ttf'),
    SourceSans: require('../../assets/fonts/source-sans-3-regular.ttf'),
    SourceSansSemibold: require('../../assets/fonts/source-sans-3-semibold.ttf'),
  });

  const readyToShow = ready && (fontsLoaded || Boolean(fontError));
  useEffect(() => {
    if (readyToShow) void SplashScreen.hideAsync().catch(() => undefined);
  }, [readyToShow]);

  if (!readyToShow) return null;
  const home = getHomeRoute(user?.role);

  return (
    <>
      <StatusBar barStyle={colorMode === 'dark' ? 'light-content' : 'dark-content'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.background },
        }}
      >
        <Stack.Protected guard={home === 'index'} redirectTo={home}>
          <Stack.Screen name="index" />
        </Stack.Protected>
        {workspaces.map((workspace) => (
          <Stack.Protected key={workspace} guard={home === workspace} redirectTo={home}>
            <Stack.Screen name={workspace} />
          </Stack.Protected>
        ))}
        <Stack.Screen name="settings" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
};

const RootLayout = () => (
  <SafeAreaProvider>
    <PreferencesProvider>
      <QueryProvider>
        <SessionProvider>
          <RootNavigator />
        </SessionProvider>
      </QueryProvider>
    </PreferencesProvider>
  </SafeAreaProvider>
);

export default RootLayout;
