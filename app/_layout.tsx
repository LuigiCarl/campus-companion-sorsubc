import { Stack, useRouter, useSegments } from "expo-router";
import React, { useEffect, useMemo } from "react";
import { ActivityIndicator, StatusBar, View } from "react-native";
import { MD3DarkTheme, MD3LightTheme, PaperProvider } from "react-native-paper";
import { getColors } from "../constants/theme";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import { DataProvider } from "../contexts/DataContext";
import { NotificationProvider } from "../contexts/NotificationContext";
import { ThemeProvider, useTheme } from "../contexts/ThemeContext";

function RootLayoutNav() {
  const { isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === "(tabs)";

    if (isAuthenticated && !inAuthGroup) {
      router.replace("/(tabs)/announcements" as any);
    } else if (!isAuthenticated && inAuthGroup) {
      router.replace("/login" as any);
    }
  }, [isAuthenticated, segments, isLoading]);

  const { isDark } = useTheme();
  const c = getColors(isDark);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: c.background,
        }}
      >
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="login" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

function InnerLayout() {
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const paperTheme = useMemo(
    () => ({
      ...(isDark ? MD3DarkTheme : MD3LightTheme),
      colors: {
        ...(isDark ? MD3DarkTheme.colors : MD3LightTheme.colors),
        primary: c.primary,
        primaryContainer: c.primaryLight,
        secondary: c.primaryLight,
        background: c.background,
        surface: c.surface,
        error: c.error,
      },
    }),
    [isDark, c],
  );

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar
        barStyle={isDark ? "light-content" : "dark-content"}
        backgroundColor={c.surface}
      />
      <AuthProvider>
        <DataProvider>
          <NotificationProvider>
            <RootLayoutNav />
          </NotificationProvider>
        </DataProvider>
      </AuthProvider>
    </PaperProvider>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <InnerLayout />
    </ThemeProvider>
  );
}
