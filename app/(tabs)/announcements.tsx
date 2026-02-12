import { MaterialCommunityIcons } from "@expo/vector-icons";
import { format, isToday, isYesterday } from "date-fns";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import {
    Divider,
    Modal,
    Portal,
    Searchbar,
    Text
} from "react-native-paper";
import { CategoryTag } from "../../components/ui/CategoryTag";
import { EmptyState } from "../../components/ui/EmptyState";
import { FilterBar } from "../../components/ui/FilterBar";
import { PriorityBadge } from "../../components/ui/PriorityBadge";
import {
    getColors,
    getCommonStyles,
    Radius,
    Spacing,
} from "../../constants/theme";
import { useData } from "../../contexts/DataContext";
import { useTheme } from "../../contexts/ThemeContext";
import { Announcement, AnnouncementCategory } from "../../types";

const CATEGORIES: AnnouncementCategory[] = [
  "Academic",
  "Administrative",
  "Sports",
  "Other",
];

function formatRelativeDate(date: Date): string {
  if (isToday(date)) return `Today at ${format(date, "h:mm a")}`;
  if (isYesterday(date)) return `Yesterday at ${format(date, "h:mm a")}`;
  return format(date, "MMM d, yyyy");
}

export default function AnnouncementsScreen() {
  const { announcements, markAnnouncementAsRead } = useData();
  const { isDark } = useTheme();
  const c = getColors(isDark);
  const cs = useMemo(() => getCommonStyles(c), [isDark]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<AnnouncementCategory | null>(null);
  const [selectedAnnouncement, setSelectedAnnouncement] =
    useState<Announcement | null>(null);

  const filteredAnnouncements = announcements
    .filter((a) => {
      const matchesSearch =
        a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        !selectedCategory || a.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => b.datePosted.getTime() - a.datePosted.getTime());

  const unreadCount = announcements.filter((a) => !a.isRead).length;

  const handleAnnouncementPress = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    if (!announcement.isRead) {
      markAnnouncementAsRead(announcement.id);
    }
  };

  const renderAnnouncement = ({ item }: { item: Announcement }) => (
    <Pressable
      onPress={() => handleAnnouncementPress(item)}
      style={({ pressed }) => [
        cs.card,
        !item.isRead && { borderLeftWidth: 3, borderLeftColor: c.primary },
        pressed && styles.pressed,
      ]}
    >
      <View style={cs.cardContent}>
        <View style={[cs.spaceBetween, { marginBottom: Spacing.md }]}>
          <View style={[cs.row, { gap: Spacing.sm }]}>
            <PriorityBadge priority={item.priority} />
            <CategoryTag category={item.category} />
          </View>
          {!item.isRead && (
            <View style={[styles.unreadDot, { backgroundColor: c.primary }]} />
          )}
        </View>

        <Text
          variant="titleMedium"
          style={[
            {
              fontWeight: "600",
              color: c.textPrimary,
              marginBottom: Spacing.xs,
              lineHeight: 22,
            },
            !item.isRead && { fontWeight: "700" },
          ]}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        <Text
          variant="bodyMedium"
          numberOfLines={2}
          style={{ color: c.textSecondary, lineHeight: 20 }}
        >
          {item.content}
        </Text>

        <View style={[cs.row, { gap: Spacing.xs, marginTop: Spacing.md }]}>
          <MaterialCommunityIcons
            name="clock-outline"
            size={14}
            color={c.textMuted}
          />
          <Text variant="bodySmall" style={{ color: c.textMuted }}>
            {formatRelativeDate(item.datePosted)}
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View style={cs.screenContainer}>
      <View
        style={[
          styles.headerArea,
          { backgroundColor: c.surface, borderBottomColor: c.border },
        ]}
      >
        {unreadCount > 0 && (
          <View
            style={[styles.unreadBanner, { backgroundColor: c.primarySurface }]}
          >
            <MaterialCommunityIcons
              name="email-outline"
              size={16}
              color={c.primary}
            />
            <Text
              variant="labelMedium"
              style={{ color: c.primary, fontWeight: "600" }}
            >
              {unreadCount} unread announcement{unreadCount > 1 ? "s" : ""}
            </Text>
          </View>
        )}

        <Searchbar
          placeholder="Search announcements..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[cs.searchbar, { backgroundColor: c.surfaceVariant }]}
          inputStyle={{ fontSize: 15 }}
          elevation={0}
        />

        <FilterBar
          options={CATEGORIES}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <FlatList
        data={filteredAnnouncements}
        renderItem={renderAnnouncement}
        keyExtractor={(item) => item.id}
        contentContainerStyle={cs.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="bullhorn-outline"
            title="No announcements found"
            subtitle={
              searchQuery
                ? "Try a different search term"
                : "Check back later for updates"
            }
          />
        }
      />

      <Portal>
        <Modal
          visible={!!selectedAnnouncement}
          onDismiss={() => setSelectedAnnouncement(null)}
          contentContainerStyle={cs.modal}
        >
          {selectedAnnouncement && (
            <View style={{ maxHeight: "100%" }}>
              {/* Fixed header with close button */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingHorizontal: Spacing.xxl,
                  paddingTop: Spacing.xl,
                  paddingBottom: Spacing.sm,
                }}
              >
                <View style={[cs.row, { gap: Spacing.sm }]}>
                  <PriorityBadge priority={selectedAnnouncement.priority} />
                  <CategoryTag category={selectedAnnouncement.category} />
                </View>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setSelectedAnnouncement(null)}
                  hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: c.surfaceVariant,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={18}
                    color={c.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={{ paddingHorizontal: Spacing.xxl }}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: Spacing.xxl }}
              >
                <Text
                  variant="headlineSmall"
                  style={{
                    fontWeight: "700",
                    color: c.textPrimary,
                    marginBottom: Spacing.sm,
                    lineHeight: 30,
                  }}
                >
                  {selectedAnnouncement.title}
                </Text>

                <View
                  style={[
                    cs.row,
                    { gap: Spacing.xs, marginBottom: Spacing.xl },
                  ]}
                >
                  <MaterialCommunityIcons
                    name="clock-outline"
                    size={14}
                    color={c.textMuted}
                  />
                  <Text variant="bodySmall" style={{ color: c.textMuted }}>
                    {format(
                      selectedAnnouncement.datePosted,
                      "MMMM d, yyyy 'at' h:mm a",
                    )}
                  </Text>
                </View>

                <Divider style={{ marginBottom: Spacing.xl }} />

                <Text
                  variant="bodyLarge"
                  style={{
                    color: c.textPrimary,
                    lineHeight: 26,
                    marginBottom: Spacing.xxl,
                  }}
                >
                  {selectedAnnouncement.content}
                </Text>
              </ScrollView>
            </View>
          )}
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  headerArea: {
    borderBottomWidth: 1,
    paddingBottom: Spacing.xs,
  },
  unreadBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm + 2,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    borderRadius: Radius.md,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
