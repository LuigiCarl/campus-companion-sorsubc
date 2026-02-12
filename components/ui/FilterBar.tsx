import React, { useMemo } from "react";
import { ScrollView, StyleSheet, TouchableOpacity } from "react-native";
import { Text } from "react-native-paper";
import { getColors, Radius, Spacing } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";

interface FilterBarProps<T extends string> {
  options: T[];
  selected: T | null;
  onSelect: (value: T | null) => void;
  allLabel?: string;
}

export function FilterBar<T extends string>({
  options,
  selected,
  onSelect,
  allLabel = "All",
}: FilterBarProps<T>) {
  const { isDark } = useTheme();
  const c = getColors(isDark);

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          paddingHorizontal: Spacing.lg,
          paddingBottom: Spacing.md,
          gap: Spacing.sm,
        },
        chip: {
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.sm + 1,
          borderRadius: Radius.full,
          backgroundColor: c.surfaceVariant,
          borderWidth: 1,
          borderColor: c.border,
        },
        chipSelected: {
          backgroundColor: c.primary,
          borderColor: c.primary,
        },
        chipText: {
          color: c.textSecondary,
          fontSize: 13,
        },
        chipTextSelected: {
          color: c.textOnPrimary,
        },
      }),
    [isDark],
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onSelect(null)}
        style={[styles.chip, !selected && styles.chipSelected]}
      >
        <Text
          variant="labelMedium"
          style={[styles.chipText, !selected && styles.chipTextSelected]}
        >
          {allLabel}
        </Text>
      </TouchableOpacity>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          activeOpacity={0.7}
          onPress={() => onSelect(option === selected ? null : option)}
          style={[styles.chip, selected === option && styles.chipSelected]}
        >
          <Text
            variant="labelMedium"
            style={[
              styles.chipText,
              selected === option && styles.chipTextSelected,
            ]}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}
