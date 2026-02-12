import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import {
    getCategoryIcon,
    getColors,
    Radius,
    Spacing,
} from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";

interface CategoryTagProps {
  category: string;
  showIcon?: boolean;
}

export function CategoryTag({ category, showIcon = true }: CategoryTagProps) {
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        tag: {
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: Spacing.sm + 2,
          paddingVertical: Spacing.xs,
          borderRadius: Radius.full,
          backgroundColor: c.surfaceVariant,
          gap: Spacing.xs,
        },
        text: {
          fontSize: 12,
          color: c.textSecondary,
          fontWeight: "500",
        },
      }),
    [isDark],
  );

  return (
    <View style={styles.tag}>
      {showIcon && (
        <MaterialCommunityIcons
          name={getCategoryIcon(category) as any}
          size={13}
          color={c.textSecondary}
        />
      )}
      <Text style={styles.text}>{category}</Text>
    </View>
  );
}
