import { MaterialCommunityIcons } from "@expo/vector-icons";
import { format, isToday, isTomorrow } from "date-fns";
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
import {
    getColors,
    getCommonStyles,
    Radius,
    Spacing,
} from "../../constants/theme";
import { useData } from "../../contexts/DataContext";
import { useTheme } from "../../contexts/ThemeContext";
import { Event, EventCategory, RSVPStatus } from "../../types";

const CATEGORIES: EventCategory[] = [
  "Academic",
  "Sports",
  "Social",
  "Career",
  "Other",
];

function formatEventDate(date: Date): string {
  if (isToday(date)) return `Today, ${format(date, "h:mm a")}`;
  if (isTomorrow(date)) return `Tomorrow, ${format(date, "h:mm a")}`;
  return format(date, "EEE, MMM d 'at' h:mm a");
}

export default function EventsScreen() {
  const { events, updateEventRSVP } = useData();
  const { isDark } = useTheme();
  const c = getColors(isDark);
  const cs = useMemo(() => getCommonStyles(c), [isDark]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<EventCategory | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [viewMode, setViewMode] = useState<"upcoming" | "past">("upcoming");

  const now = new Date();

  const filteredEvents = useMemo(
    () =>
      events
        .filter((e) => {
          const matchesSearch =
            e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            e.description.toLowerCase().includes(searchQuery.toLowerCase());
          const matchesCategory =
            !selectedCategory || e.category === selectedCategory;
          const matchesTime =
            viewMode === "upcoming" ? e.startDate >= now : e.startDate < now;
          return matchesSearch && matchesCategory && matchesTime;
        })
        .sort((a, b) =>
          viewMode === "upcoming"
            ? a.startDate.getTime() - b.startDate.getTime()
            : b.startDate.getTime() - a.startDate.getTime(),
        ),
    [events, searchQuery, selectedCategory, viewMode],
  );

  const handleRSVP = (eventId: string, status: RSVPStatus) => {
    if (status) {
      updateEventRSVP(eventId, status);
      if (selectedEvent?.id === eventId) {
        setSelectedEvent({ ...selectedEvent, rsvpStatus: status });
      }
    }
  };

  const rsvpOptions: { status: RSVPStatus; icon: string; label: string }[] = [
    { status: "attending", icon: "check-circle-outline", label: "Going" },
    { status: "interested", icon: "star-outline", label: "Interested" },
    {
      status: "not-attending",
      icon: "close-circle-outline",
      label: "Can't Go",
    },
  ];

  const renderEvent = ({ item }: { item: Event }) => (
    <Pressable
      onPress={() => setSelectedEvent(item)}
      style={({ pressed }) => [cs.card, pressed && styles.pressed]}
    >
      <View style={cs.cardContent}>
        <View style={[cs.spaceBetween, { marginBottom: Spacing.md }]}>
          <CategoryTag category={item.category} />
          {item.rsvpStatus && (
            <View
              style={{
                paddingHorizontal: Spacing.sm + 2,
                paddingVertical: Spacing.xs,
                borderRadius: Radius.full,
                backgroundColor:
                  item.rsvpStatus === "attending"
                    ? c.successLight
                    : item.rsvpStatus === "interested"
                      ? c.warningLight
                      : c.errorLight,
              }}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: "600",
                  color:
                    item.rsvpStatus === "attending"
                      ? c.success
                      : item.rsvpStatus === "interested"
                        ? c.warning
                        : c.error,
                }}
              >
                {item.rsvpStatus === "attending"
                  ? "Going"
                  : item.rsvpStatus === "interested"
                    ? "Interested"
                    : "Can't Go"}
              </Text>
            </View>
          )}
        </View>

        <Text
          variant="titleMedium"
          style={{
            fontWeight: "700",
            color: c.textPrimary,
            marginBottom: Spacing.md,
            lineHeight: 24,
          }}
          numberOfLines={2}
        >
          {item.name}
        </Text>

        <View style={{ gap: Spacing.sm, marginBottom: Spacing.md }}>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="calendar-clock"
              size={16}
              color={c.primary}
            />
            <Text
              variant="bodyMedium"
              style={{ color: c.textSecondary, fontSize: 14, flex: 1 }}
            >
              {formatEventDate(item.startDate)}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="map-marker-outline"
              size={16}
              color={c.primary}
            />
            <Text
              variant="bodyMedium"
              style={{ color: c.textSecondary, fontSize: 14, flex: 1 }}
              numberOfLines={1}
            >
              {item.location}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <MaterialCommunityIcons
              name="account-outline"
              size={16}
              color={c.primary}
            />
            <Text
              variant="bodyMedium"
              style={{ color: c.textSecondary, fontSize: 14 }}
            >
              {item.organizer}
            </Text>
          </View>
        </View>

        <Text
          variant="bodySmall"
          numberOfLines={2}
          style={{ color: c.textMuted, lineHeight: 18 }}
        >
          {item.description}
        </Text>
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
        <Searchbar
          placeholder="Search events..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={[cs.searchbar, { backgroundColor: c.surfaceVariant }]}
          inputStyle={{ fontSize: 15 }}
          elevation={0}
        />

        <View style={[styles.toggleRow, { backgroundColor: c.surfaceVariant }]}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setViewMode("upcoming")}
            style={[
              styles.toggleButton,
              viewMode === "upcoming" && [
                styles.toggleActive,
                { backgroundColor: c.surface, shadowColor: c.shadow },
              ],
            ]}
          >
            <Text
              variant="labelMedium"
              style={{
                color:
                  viewMode === "upcoming" ? c.textPrimary : c.textSecondary,
                fontWeight: viewMode === "upcoming" ? "600" : "400",
              }}
            >
              Upcoming
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setViewMode("past")}
            style={[
              styles.toggleButton,
              viewMode === "past" && [
                styles.toggleActive,
                { backgroundColor: c.surface, shadowColor: c.shadow },
              ],
            ]}
          >
            <Text
              variant="labelMedium"
              style={{
                color: viewMode === "past" ? c.textPrimary : c.textSecondary,
                fontWeight: viewMode === "past" ? "600" : "400",
              }}
            >
              Past
            </Text>
          </TouchableOpacity>
        </View>

        <FilterBar
          options={CATEGORIES}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <FlatList
        data={filteredEvents}
        renderItem={renderEvent}
        keyExtractor={(item) => item.id}
        contentContainerStyle={cs.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="calendar-blank-outline"
            title={
              viewMode === "upcoming" ? "No upcoming events" : "No past events"
            }
            subtitle="Check back later for new events"
          />
        }
      />

      <Portal>
        <Modal
          visible={!!selectedEvent}
          onDismiss={() => setSelectedEvent(null)}
          contentContainerStyle={cs.modal}
        >
          {selectedEvent && (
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
                <CategoryTag category={selectedEvent.category} />
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setSelectedEvent(null)}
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
                    marginTop: Spacing.lg,
                    marginBottom: Spacing.xl,
                    lineHeight: 30,
                  }}
                >
                  {selectedEvent.name}
                </Text>

                <View
                  style={{
                    backgroundColor: c.surfaceVariant,
                    borderRadius: Radius.md,
                    padding: Spacing.lg,
                    gap: Spacing.lg,
                  }}
                >
                  {[
                    {
                      icon: "calendar",
                      label: "Date",
                      value: format(
                        selectedEvent.startDate,
                        "EEEE, MMMM d, yyyy",
                      ),
                    },
                    {
                      icon: "clock-outline",
                      label: "Time",
                      value: `${format(selectedEvent.startDate, "h:mm a")} – ${format(selectedEvent.endDate, "h:mm a")}`,
                    },
                    {
                      icon: "map-marker",
                      label: "Location",
                      value: selectedEvent.location,
                    },
                    {
                      icon: "account-group",
                      label: "Organizer",
                      value: selectedEvent.organizer,
                    },
                  ].map((info) => (
                    <View
                      key={info.label}
                      style={{
                        flexDirection: "row",
                        alignItems: "flex-start",
                        gap: Spacing.md,
                      }}
                    >
                      <MaterialCommunityIcons
                        name={info.icon as any}
                        size={18}
                        color={c.primary}
                      />
                      <View>
                        <Text
                          variant="bodyMedium"
                          style={{ color: c.textMuted, fontSize: 12 }}
                        >
                          {info.label}
                        </Text>
                        <Text
                          variant="bodyLarge"
                          style={{ color: c.textPrimary, fontWeight: "500" }}
                        >
                          {info.value}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                <Divider style={{ marginVertical: Spacing.xl }} />

                <Text
                  variant="bodyLarge"
                  style={{ color: c.textPrimary, lineHeight: 26 }}
                >
                  {selectedEvent.description}
                </Text>

                <Divider style={{ marginVertical: Spacing.xl }} />

                <Text
                  variant="titleSmall"
                  style={{
                    color: c.textSecondary,
                    fontWeight: "600",
                    marginBottom: Spacing.md,
                  }}
                >
                  Are you going?
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    gap: Spacing.sm,
                    marginBottom: Spacing.xl,
                  }}
                >
                  {rsvpOptions.map((opt) => {
                    const isActive = selectedEvent.rsvpStatus === opt.status;
                    return (
                      <TouchableOpacity
                        key={opt.status}
                        activeOpacity={0.7}
                        onPress={() => handleRSVP(selectedEvent.id, opt.status)}
                        style={{
                          flex: 1,
                          alignItems: "center",
                          paddingVertical: Spacing.md,
                          borderRadius: Radius.md,
                          borderWidth: 1.5,
                          borderColor: isActive ? c.primary : c.border,
                          backgroundColor: isActive
                            ? c.primarySurface
                            : "transparent",
                          gap: Spacing.xs,
                        }}
                      >
                        <MaterialCommunityIcons
                          name={opt.icon as any}
                          size={22}
                          color={isActive ? c.primary : c.textMuted}
                        />
                        <Text
                          style={{
                            fontSize: 12,
                            fontWeight: isActive ? "600" : "500",
                            color: isActive ? c.primary : c.textMuted,
                          }}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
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
  toggleRow: {
    flexDirection: "row",
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: Radius.xl,
    padding: 3,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.lg,
    alignItems: "center",
  },
  toggleActive: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
});
