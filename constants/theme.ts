import { StyleSheet } from "react-native";

// ─── Design Tokens ────────────────────────────────────────────────────────────

export const LightColors = {
  // Brand
  primary: "#7B1F1F",
  primaryDark: "#5A0F0F",
  primaryLight: "#A84444",
  primarySurface: "#FEF2F2",

  // Neutrals
  background: "#F7F8FA",
  surface: "#FFFFFF",
  surfaceVariant: "#F0F2F5",
  surfaceElevated: "#FFFFFF",
  border: "#E5E7EB",

  // Text
  textPrimary: "#111827",
  textSecondary: "#6B7280",
  textMuted: "#9CA3AF",
  textOnPrimary: "#FFFFFF",

  // Semantic
  success: "#059669",
  successLight: "#ECFDF5",
  warning: "#D97706",
  warningLight: "#FFFBEB",
  error: "#DC2626",
  errorLight: "#FEF2F2",
  info: "#2563EB",
  infoLight: "#EFF6FF",

  // Misc
  overlay: "rgba(0,0,0,0.45)",
  shadow: "rgba(0,0,0,0.08)",
  cardShadow: "rgba(0,0,0,0.04)",
} as const;

export const DarkColors = {
  // Brand
  primary: "#D46A6A",
  primaryDark: "#7B1F1F",
  primaryLight: "#EF9A9A",
  primarySurface: "#2A1616",

  // Neutrals
  background: "#0F0F0F",
  surface: "#1A1A1A",
  surfaceVariant: "#252525",
  surfaceElevated: "#222222",
  border: "#2E2E2E",

  // Text
  textPrimary: "#F3F4F6",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
  textOnPrimary: "#FFFFFF",

  // Semantic
  success: "#34D399",
  successLight: "#0D2818",
  warning: "#FBBF24",
  warningLight: "#2A2008",
  error: "#F87171",
  errorLight: "#2A1010",
  info: "#60A5FA",
  infoLight: "#0F1A2E",

  // Misc
  overlay: "rgba(0,0,0,0.65)",
  shadow: "rgba(0,0,0,0.3)",
  cardShadow: "rgba(0,0,0,0.2)",
} as const;

export type ColorPalette = {
  [K in keyof typeof LightColors]: string;
};

export const getColors = (isDark: boolean): ColorPalette =>
  isDark ? DarkColors : LightColors;

// Default light colors for static usage / backwards compat
export const Colors = LightColors;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
} as const;

export const Radius = {
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 28,
  full: 999,
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  xxl: 24,
  hero: 30,
} as const;

// ─── Common Styles ────────────────────────────────────────────────────────────

export const CommonStyles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    marginBottom: Spacing.md,
    shadowColor: Colors.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardContent: {
    padding: Spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  spaceBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  sectionPadding: {
    paddingHorizontal: Spacing.xl,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: 100,
  },
  searchbar: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    elevation: 0,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
    paddingHorizontal: Spacing.xxxl,
  },
  modal: {
    backgroundColor: Colors.surface,
    marginHorizontal: Spacing.lg,
    borderRadius: Radius.xxl,
    maxHeight: "85%",
    overflow: "hidden",
  },
  modalPadding: {
    padding: Spacing.xxl,
  },
});

// Dynamic common styles that adapt to the current color palette
export const getCommonStyles = (c: ColorPalette) =>
  StyleSheet.create({
    screenContainer: {
      flex: 1,
      backgroundColor: c.background,
    },
    card: {
      backgroundColor: c.surface,
      borderRadius: Radius.xl,
      marginBottom: Spacing.md,
      shadowColor: c.cardShadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 1,
      shadowRadius: 8,
      elevation: 2,
      borderWidth: 1,
      borderColor: c.border,
    },
    cardContent: {
      padding: Spacing.lg,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
    },
    spaceBetween: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: Spacing.sm,
    },
    sectionPadding: {
      paddingHorizontal: Spacing.xl,
    },
    listContent: {
      paddingHorizontal: Spacing.lg,
      paddingTop: Spacing.md,
      paddingBottom: 100,
    },
    searchbar: {
      marginHorizontal: Spacing.lg,
      marginTop: Spacing.md,
      marginBottom: Spacing.md,
      borderRadius: Radius.xl,
      elevation: 0,
      backgroundColor: c.surfaceVariant,
      borderWidth: 1,
      borderColor: c.border,
    },
    emptyContainer: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 64,
      paddingHorizontal: Spacing.xxxl,
    },
    modal: {
      backgroundColor: c.surface,
      marginHorizontal: Spacing.lg,
      borderRadius: Radius.xxl,
      maxHeight: "85%",
      overflow: "hidden",
    },
    modalPadding: {
      padding: Spacing.xxl,
    },
  });

// ─── Priority / Category Helpers ──────────────────────────────────────────────

export const getPriorityStyle = (priority: string) => {
  switch (priority) {
    case "Urgent":
      return { bg: Colors.error, text: "#fff", surface: Colors.errorLight };
    case "Important":
      return { bg: Colors.warning, text: "#fff", surface: Colors.warningLight };
    default:
      return { bg: Colors.info, text: "#fff", surface: Colors.infoLight };
  }
};

export const getCategoryIcon = (category: string) => {
  const map: Record<string, string> = {
    Academic: "school",
    Administrative: "office-building",
    Sports: "basketball",
    Career: "briefcase",
    Social: "account-group",
    Assignment: "file-document-edit",
    Exam: "clipboard-text",
    Meeting: "account-multiple",
    Personal: "account",
    Other: "dots-horizontal-circle",
  };
  return map[category] || "tag";
};
