import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { getColors, Radius, Spacing } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";

interface PriorityBadgeProps {
  priority: string;
  size?: "sm" | "md";
}

export function PriorityBadge({ priority, size = "md" }: PriorityBadgeProps) {
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const getStyle = () => {
    switch (priority) {
      case "Urgent":
        return { bg: c.errorLight, text: c.error, dot: c.error };
      case "Important":
        return { bg: c.warningLight, text: c.warning, dot: c.warning };
      default:
        return { bg: c.infoLight, text: c.info, dot: c.info };
    }
  };

  const style = getStyle();
  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: style.bg },
        isSmall && styles.badgeSmall,
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: style.dot },
          isSmall && styles.dotSmall,
        ]}
      />
      <Text
        style={[
          styles.text,
          { color: style.text },
          isSmall && styles.textSmall,
        ]}
      >
        {priority}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 1,
    borderRadius: Radius.full,
    gap: Spacing.xs + 2,
  },
  badgeSmall: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  dotSmall: {
    width: 5,
    height: 5,
  },
  text: {
    fontSize: 12,
    fontWeight: "600",
  },
  textSmall: {
    fontSize: 10,
  },
});
