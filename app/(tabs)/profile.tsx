import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import { Avatar, Divider, Switch, Text, TextInput } from "react-native-paper";
import { getColors, Radius, Spacing } from "../../constants/theme";
import { useAuth } from "../../contexts/AuthContext";
import { useNotifications } from "../../contexts/NotificationContext";
import { useTheme } from "../../contexts/ThemeContext";

export default function ProfileScreen() {
  const { user, signOut, updateUser } = useAuth();
  const { isDark, mode, setMode, toggleDark } = useTheme();
  const { settings, updateSettings, permissionStatus, requestPermission } =
    useNotifications();
  const c = getColors(isDark);

  // ── Edit state ───────────────────────────────────────────────────
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({
    name: user?.name ?? "",
    studentId: user?.studentId ?? "",
    major: user?.major ?? "",
    year: user?.year?.toString() ?? "",
  });
  const [saving, setSaving] = useState(false);

  const startEditing = useCallback(() => {
    setDraft({
      name: user?.name ?? "",
      studentId: user?.studentId ?? "",
      major: user?.major ?? "",
      year: user?.year?.toString() ?? "",
    });
    setEditing(true);
  }, [user]);

  const cancelEditing = () => setEditing(false);

  const saveProfile = async () => {
    if (!draft.name.trim()) {
      Alert.alert("Validation", "Name cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      await updateUser({
        name: draft.name.trim(),
        studentId: draft.studentId.trim() || undefined,
        major: draft.major.trim() || undefined,
        year: draft.year ? Number(draft.year) : undefined,
      });
      setEditing(false);
    } catch {
      Alert.alert("Error", "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  // ── Image picker ─────────────────────────────────────────────────
  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Allow photo access to change your profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      await updateUser({ profileImage: result.assets[0].uri });
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission needed",
        "Allow camera access to take a profile picture.",
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      await updateUser({ profileImage: result.assets[0].uri });
    }
  };

  const showImageOptions = () => {
    if (Platform.OS === "web") {
      pickImage();
      return;
    }
    Alert.alert("Profile Picture", "Choose an option", [
      { text: "Take Photo", onPress: takePhoto },
      { text: "Choose from Gallery", onPress: pickImage },
      ...(user?.profileImage
        ? [
            {
              text: "Remove Photo",
              style: "destructive" as const,
              onPress: () => updateUser({ profileImage: undefined }),
            },
          ]
        : []),
      { text: "Cancel", style: "cancel" as const },
    ]);
  };

  // ── Helpers ──────────────────────────────────────────────────────
  const getInitials = (name?: string) => {
    if (!name) return "?";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login" as any);
  };

  const themeOptions: {
    key: "light" | "dark" | "system";
    label: string;
    icon: string;
  }[] = [
    { key: "light", label: "Light", icon: "white-balance-sunny" },
    { key: "dark", label: "Dark", icon: "moon-waning-crescent" },
    { key: "system", label: "System", icon: "cellphone" },
  ];

  // ── Render ───────────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={[styles.container, { backgroundColor: c.background }]}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Profile Header */}
        <View
          style={[
            styles.headerCard,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          {/* Avatar / Photo */}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={showImageOptions}
            style={styles.avatarContainer}
          >
            {user?.profileImage ? (
              <Image
                source={{ uri: user.profileImage }}
                style={styles.avatarImage}
              />
            ) : (
              <Avatar.Text
                size={96}
                label={getInitials(user?.name)}
                style={{ backgroundColor: c.primary }}
                labelStyle={{
                  fontSize: 34,
                  fontWeight: "700",
                  color: c.textOnPrimary,
                }}
              />
            )}
            <View style={[styles.cameraButton, { backgroundColor: c.primary }]}>
              <MaterialCommunityIcons
                name="camera"
                size={14}
                color={c.textOnPrimary}
              />
            </View>
          </TouchableOpacity>

          {/* Editable name vs static */}
          {editing ? (
            <TextInput
              value={draft.name}
              onChangeText={(v) => setDraft((d) => ({ ...d, name: v }))}
              mode="outlined"
              label="Full Name"
              style={[styles.editInput, { backgroundColor: c.surface }]}
              outlineColor={c.border}
              activeOutlineColor={c.primary}
              textColor={c.textPrimary}
            />
          ) : (
            <>
              <Text
                variant="headlineSmall"
                style={[styles.name, { color: c.textPrimary }]}
              >
                {user?.name || "User"}
              </Text>
              <Text variant="bodyMedium" style={{ color: c.textSecondary }}>
                {user?.email || ""}
              </Text>
            </>
          )}

          {/* Edit / Save / Cancel buttons */}
          <View style={styles.editActions}>
            {editing ? (
              <>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={cancelEditing}
                  style={[
                    styles.actionButton,
                    {
                      borderColor: c.border,
                      backgroundColor: c.surfaceVariant,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color={c.textSecondary}
                  />
                  <Text
                    variant="labelMedium"
                    style={{ color: c.textSecondary, marginLeft: 4 }}
                  >
                    Cancel
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={saveProfile}
                  disabled={saving}
                  style={[
                    styles.actionButton,
                    { borderColor: c.primary, backgroundColor: c.primary },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="check"
                    size={18}
                    color={c.textOnPrimary}
                  />
                  <Text
                    variant="labelMedium"
                    style={{ color: c.textOnPrimary, marginLeft: 4 }}
                  >
                    {saving ? "Saving…" : "Save"}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={startEditing}
                style={[
                  styles.actionButton,
                  {
                    borderColor: c.primary,
                    backgroundColor: c.primarySurface,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name="pencil"
                  size={18}
                  color={c.primary}
                />
                <Text
                  variant="labelMedium"
                  style={{ color: c.primary, marginLeft: 4 }}
                >
                  Edit Profile
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Info Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: c.textMuted }]}
          >
            STUDENT INFO
          </Text>

          {editing ? (
            <>
              <TextInput
                value={draft.studentId}
                onChangeText={(v) => setDraft((d) => ({ ...d, studentId: v }))}
                mode="outlined"
                label="Student ID"
                style={[styles.editInput, { backgroundColor: c.surface }]}
                outlineColor={c.border}
                activeOutlineColor={c.primary}
                textColor={c.textPrimary}
              />
              <TextInput
                value={draft.major}
                onChangeText={(v) => setDraft((d) => ({ ...d, major: v }))}
                mode="outlined"
                label="Major"
                style={[styles.editInput, { backgroundColor: c.surface }]}
                outlineColor={c.border}
                activeOutlineColor={c.primary}
                textColor={c.textPrimary}
              />
              <TextInput
                value={draft.year}
                onChangeText={(v) =>
                  setDraft((d) => ({
                    ...d,
                    year: v.replace(/[^0-9]/g, ""),
                  }))
                }
                mode="outlined"
                label="Year"
                keyboardType="number-pad"
                style={[styles.editInput, { backgroundColor: c.surface }]}
                outlineColor={c.border}
                activeOutlineColor={c.primary}
                textColor={c.textPrimary}
              />
            </>
          ) : (
            <>
              <InfoRow
                icon="card-account-details-outline"
                label="Student ID"
                value={user?.studentId || "N/A"}
                colors={c}
              />
              <Divider style={{ backgroundColor: c.border }} />
              <InfoRow
                icon="book-open-variant"
                label="Major"
                value={user?.major || "N/A"}
                colors={c}
              />
              <Divider style={{ backgroundColor: c.border }} />
              <InfoRow
                icon="school-outline"
                label="Year"
                value={user?.year ? `Year ${user.year}` : "N/A"}
                colors={c}
              />
              <Divider style={{ backgroundColor: c.border }} />
              <InfoRow
                icon="shield-account-outline"
                label="Role"
                value={user?.role === "admin" ? "Administrator" : "Student"}
                colors={c}
              />
            </>
          )}
        </View>

        {/* Appearance Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: c.textMuted }]}
          >
            APPEARANCE
          </Text>

          <View style={styles.themeRow}>
            {themeOptions.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                activeOpacity={0.7}
                onPress={() => setMode(opt.key)}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      mode === opt.key ? c.primary : c.surfaceVariant,
                    borderColor: mode === opt.key ? c.primary : c.border,
                  },
                ]}
              >
                <MaterialCommunityIcons
                  name={opt.icon as any}
                  size={20}
                  color={mode === opt.key ? c.textOnPrimary : c.textSecondary}
                />
                <Text
                  variant="labelMedium"
                  style={{
                    color: mode === opt.key ? c.textOnPrimary : c.textSecondary,
                    marginTop: 4,
                  }}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Divider
            style={{ backgroundColor: c.border, marginTop: Spacing.md }}
          />

          <View style={styles.switchRow}>
            <View style={styles.switchRowLeft}>
              <MaterialCommunityIcons
                name={isDark ? "moon-waning-crescent" : "white-balance-sunny"}
                size={22}
                color={c.textSecondary}
              />
              <Text
                variant="bodyLarge"
                style={{ color: c.textPrimary, marginLeft: Spacing.md }}
              >
                Dark Mode
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleDark}
              color={c.primary}
            />
          </View>
        </View>

        {/* Notification Settings Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: c.textMuted }]}
          >
            NOTIFICATIONS
          </Text>

          {Platform.OS === "web" ? (
            <View style={styles.switchRow}>
              <View style={styles.switchRowLeft}>
                <MaterialCommunityIcons
                  name="bell-off-outline"
                  size={22}
                  color={c.textMuted}
                />
                <Text
                  variant="bodyMedium"
                  style={{ color: c.textMuted, marginLeft: Spacing.md }}
                >
                  Notifications not available on web
                </Text>
              </View>
            </View>
          ) : (
            <>
              {permissionStatus !== "granted" && (
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={async () => {
                    const granted = await requestPermission();
                    if (granted) {
                      await updateSettings({ enabled: true });
                    }
                  }}
                  style={[
                    styles.permissionBanner,
                    {
                      backgroundColor: c.warningLight,
                      borderColor: c.warning,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="bell-alert-outline"
                    size={20}
                    color={c.warning}
                  />
                  <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                    <Text
                      variant="labelMedium"
                      style={{ color: c.warning, fontWeight: "600" }}
                    >
                      Enable Notifications
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: c.textSecondary, marginTop: 2 }}
                    >
                      Tap to allow notifications for reminders and announcements
                    </Text>
                  </View>
                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={20}
                    color={c.warning}
                  />
                </TouchableOpacity>
              )}

              <View style={styles.switchRow}>
                <View style={styles.switchRowLeft}>
                  <MaterialCommunityIcons
                    name="bell-outline"
                    size={22}
                    color={c.textSecondary}
                  />
                  <View style={{ marginLeft: Spacing.md }}>
                    <Text variant="bodyLarge" style={{ color: c.textPrimary }}>
                      Push Notifications
                    </Text>
                    <Text variant="bodySmall" style={{ color: c.textMuted }}>
                      Receive alerts for upcoming tasks
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.enabled && permissionStatus === "granted"}
                  onValueChange={async (val) => {
                    if (val && permissionStatus !== "granted") {
                      const granted = await requestPermission();
                      if (!granted) return;
                    }
                    updateSettings({ enabled: val });
                  }}
                  color={c.primary}
                />
              </View>

              <Divider style={{ backgroundColor: c.border }} />

              <View style={styles.switchRow}>
                <View style={styles.switchRowLeft}>
                  <MaterialCommunityIcons
                    name="clock-alert-outline"
                    size={22}
                    color={c.textSecondary}
                  />
                  <View style={{ marginLeft: Spacing.md }}>
                    <Text variant="bodyLarge" style={{ color: c.textPrimary }}>
                      Reminder Alerts
                    </Text>
                    <Text variant="bodySmall" style={{ color: c.textMuted }}>
                      15 min before due date
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.reminderAlerts}
                  onValueChange={(val) =>
                    updateSettings({ reminderAlerts: val })
                  }
                  disabled={!settings.enabled}
                  color={c.primary}
                />
              </View>

              <Divider style={{ backgroundColor: c.border }} />

              <View style={styles.switchRow}>
                <View style={styles.switchRowLeft}>
                  <MaterialCommunityIcons
                    name="bullhorn-outline"
                    size={22}
                    color={c.textSecondary}
                  />
                  <View style={{ marginLeft: Spacing.md }}>
                    <Text variant="bodyLarge" style={{ color: c.textPrimary }}>
                      Announcement Alerts
                    </Text>
                    <Text variant="bodySmall" style={{ color: c.textMuted }}>
                      New announcements
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.announcementAlerts}
                  onValueChange={(val) =>
                    updateSettings({ announcementAlerts: val })
                  }
                  disabled={!settings.enabled}
                  color={c.primary}
                />
              </View>

              <Divider style={{ backgroundColor: c.border }} />

              <View style={styles.switchRow}>
                <View style={styles.switchRowLeft}>
                  <MaterialCommunityIcons
                    name="volume-high"
                    size={22}
                    color={c.textSecondary}
                  />
                  <Text
                    variant="bodyLarge"
                    style={{
                      color: c.textPrimary,
                      marginLeft: Spacing.md,
                    }}
                  >
                    Sound
                  </Text>
                </View>
                <Switch
                  value={settings.soundEnabled}
                  onValueChange={(val) => updateSettings({ soundEnabled: val })}
                  disabled={!settings.enabled}
                  color={c.primary}
                />
              </View>

              <Divider style={{ backgroundColor: c.border }} />

              <View style={styles.switchRow}>
                <View style={styles.switchRowLeft}>
                  <MaterialCommunityIcons
                    name="vibrate"
                    size={22}
                    color={c.textSecondary}
                  />
                  <Text
                    variant="bodyLarge"
                    style={{
                      color: c.textPrimary,
                      marginLeft: Spacing.md,
                    }}
                  >
                    Vibration
                  </Text>
                </View>
                <Switch
                  value={settings.vibrationEnabled}
                  onValueChange={(val) =>
                    updateSettings({ vibrationEnabled: val })
                  }
                  disabled={!settings.enabled}
                  color={c.primary}
                />
              </View>
            </>
          )}
        </View>

        {/* App Info Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: c.surface, borderColor: c.border },
          ]}
        >
          <Text
            variant="titleSmall"
            style={[styles.sectionTitle, { color: c.textMuted }]}
          >
            APP
          </Text>

          <InfoRow
            icon="information-outline"
            label="Version"
            value="1.0.0"
            colors={c}
          />
          <Divider style={{ backgroundColor: c.border }} />
          <InfoRow
            icon="cellphone"
            label="Platform"
            value={
              Platform.OS === "web"
                ? "Web"
                : Platform.OS === "ios"
                  ? "iOS"
                  : "Android"
            }
            colors={c}
          />
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handleSignOut}
          style={[
            styles.signOutButton,
            { backgroundColor: c.errorLight, borderColor: c.error },
          ]}
        >
          <MaterialCommunityIcons name="logout" size={20} color={c.error} />
          <Text
            variant="labelLarge"
            style={{ color: c.error, marginLeft: Spacing.sm }}
          >
            Sign Out
          </Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function InfoRow({
  icon,
  label,
  value,
  colors: c,
}: {
  icon: string;
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons
        name={icon as any}
        size={20}
        color={c.textMuted}
      />
      <View style={styles.infoContent}>
        <Text variant="bodySmall" style={{ color: c.textMuted }}>
          {label}
        </Text>
        <Text
          variant="bodyLarge"
          style={{ color: c.textPrimary, fontWeight: "500" }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  headerCard: {
    alignItems: "center",
    paddingVertical: Spacing.xxxxl,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.xxl,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  avatarContainer: {
    position: "relative",
    marginBottom: Spacing.md,
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  cameraButton: {
    position: "absolute",
    bottom: 2,
    right: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
    borderColor: "#fff",
  },
  name: {
    fontWeight: "700",
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
    letterSpacing: -0.3,
  },
  editInput: {
    width: "100%",
    marginBottom: Spacing.sm,
  },
  editActions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm + 2,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  section: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.xs,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontWeight: "700",
    letterSpacing: 0.8,
    fontSize: 11,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  infoContent: {
    flex: 1,
  },
  themeRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  themeOption: {
    flex: 1,
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.md,
  },
  switchRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  signOutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
});
