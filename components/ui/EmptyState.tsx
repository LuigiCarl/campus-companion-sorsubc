import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { getColors, Spacing } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";

interface EmptyStateProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  title: string;
  subtitle?: string;
}

export function EmptyState({ icon, title, subtitle }: EmptyStateProps) {
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          alignItems: "center",
          justifyContent: "center",
          paddingVertical: 80,
          paddingHorizontal: Spacing.xxxl,
        },
        iconCircle: {
          width: 88,
          height: 88,
          borderRadius: 44,
          backgroundColor: c.surfaceVariant,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: Spacing.xl,
        },
        title: {
          color: c.textSecondary,
          textAlign: "center",
          marginBottom: Spacing.xs,
          fontWeight: "600",
        },
        subtitle: {
          color: c.textMuted,
          textAlign: "center",
          lineHeight: 20,
        },
      }),
    [isDark],
  );

  return (
    <View style={styles.container}>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name={icon} size={40} color={c.textMuted} />
      </View>
      <Text variant="titleMedium" style={styles.title}>
        {title}
      </Text>
      {subtitle && (
        <Text variant="bodyMedium" style={styles.subtitle}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}
