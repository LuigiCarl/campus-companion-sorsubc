import { MaterialCommunityIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    View,
} from "react-native";
import { Button, Text, TextInput } from "react-native-paper";
import { getColors, Radius, Spacing } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { signIn } = useAuth();
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: c.primary,
        },
        scrollContent: {
          flexGrow: 1,
        },
        hero: {
          paddingTop: 90,
          paddingBottom: 48,
          paddingHorizontal: Spacing.xxxl,
          alignItems: "center",
        },
        logoCircle: {
          width: 96,
          height: 96,
          borderRadius: 48,
          backgroundColor: "rgba(255,255,255,0.12)",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: Spacing.xxl,
        },
        heroTitle: {
          color: c.textOnPrimary,
          fontWeight: "800",
          textAlign: "center",
          lineHeight: 40,
          letterSpacing: -0.5,
          marginBottom: Spacing.sm,
        },
        heroSubtitle: {
          color: "rgba(255,255,255,0.65)",
          textAlign: "center",
          fontSize: 16,
        },
        formContainer: {
          flex: 1,
          backgroundColor: c.background,
          borderTopLeftRadius: Radius.xxl + 4,
          borderTopRightRadius: Radius.xxl + 4,
          paddingTop: Spacing.xxxxl,
          paddingHorizontal: Spacing.xxl,
          paddingBottom: Spacing.xxxl,
        },
        formCard: {
          flex: 1,
        },
        formTitle: {
          color: c.textPrimary,
          fontWeight: "700",
          marginBottom: Spacing.xs,
          letterSpacing: -0.3,
        },
        formSubtitle: {
          color: c.textSecondary,
          marginBottom: Spacing.xxl,
        },
        input: {
          marginBottom: Spacing.lg,
          backgroundColor: c.surface,
        },
        inputOutline: {
          borderColor: c.border,
        },
        button: {
          marginTop: Spacing.md,
          borderRadius: Radius.xl,
          backgroundColor: c.primary,
        },
        buttonContent: {
          paddingVertical: Spacing.md,
        },
        buttonLabel: {
          fontSize: 16,
          fontWeight: "700",
          letterSpacing: 0.3,
        },
        hintRow: {
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: Spacing.xs,
          marginTop: Spacing.xxl,
        },
        hint: {
          color: c.textMuted,
        },
      }),
    [isDark],
  );

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter email and password");
      return;
    }

    setLoading(true);
    try {
      await signIn(email, password);
      router.replace("/(tabs)/announcements");
    } catch (error) {
      alert("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.logoCircle}>
            <MaterialCommunityIcons
              name="school"
              size={48}
              color={c.textOnPrimary}
            />
          </View>
          <Text variant="headlineLarge" style={styles.heroTitle}>
            Campus{"\n"}Companion
          </Text>
          <Text variant="bodyLarge" style={styles.heroSubtitle}>
            Your campus life, simplified
          </Text>
        </View>

        {/* Form Section */}
        <View style={styles.formContainer}>
          <View style={styles.formCard}>
            <Text variant="titleLarge" style={styles.formTitle}>
              Welcome back
            </Text>
            <Text variant="bodyMedium" style={styles.formSubtitle}>
              Sign in to continue
            </Text>

            <TextInput
              label="Email address"
              value={email}
              onChangeText={setEmail}
              mode="outlined"
              keyboardType="email-address"
              autoCapitalize="none"
              left={<TextInput.Icon icon="email-outline" />}
              style={styles.input}
              outlineStyle={styles.inputOutline}
              theme={{ roundness: Radius.md }}
            />

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              mode="outlined"
              secureTextEntry={!showPassword}
              left={<TextInput.Icon icon="lock-outline" />}
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
              style={styles.input}
              outlineStyle={styles.inputOutline}
              theme={{ roundness: Radius.md }}
            />

            <Button
              mode="contained"
              onPress={handleLogin}
              loading={loading}
              disabled={loading}
              style={styles.button}
              contentStyle={styles.buttonContent}
              labelStyle={styles.buttonLabel}
            >
              Sign In
            </Button>

            <View style={styles.hintRow}>
              <MaterialCommunityIcons
                name="information-outline"
                size={14}
                color={c.textMuted}
              />
              <Text variant="bodySmall" style={styles.hint}>
                Demo mode — any email and password will work
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
