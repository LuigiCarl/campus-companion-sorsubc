import { MaterialCommunityIcons } from "@expo/vector-icons";
import { format } from "date-fns";
import React, { useMemo, useState } from "react";
import {
    FlatList,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    TouchableOpacity,
    View,
} from "react-native";
import {
    Button,
    FAB,
    IconButton,
    Menu,
    Modal,
    Portal,
    Text,
    TextInput,
} from "react-native-paper";
import { CategoryTag } from "../../components/ui/CategoryTag";
import { EmptyState } from "../../components/ui/EmptyState";
import { PriorityBadge } from "../../components/ui/PriorityBadge";
import {
    getColors,
    getCommonStyles,
    Radius,
    Spacing,
} from "../../constants/theme";
import { useData } from "../../contexts/DataContext";
import { useTheme } from "../../contexts/ThemeContext";
import { PriorityLevel, Reminder, ReminderCategory } from "../../types";

// Conditionally import DateTimePicker only on native platforms
let DateTimePicker: any = null;
if (Platform.OS !== "web") {
  DateTimePicker = require("@react-native-community/datetimepicker").default;
}

const CATEGORIES: ReminderCategory[] = [
  "Assignment",
  "Exam",
  "Meeting",
  "Personal",
  "Other",
];
const PRIORITIES: PriorityLevel[] = ["Normal", "Important", "Urgent"];

export default function RemindersScreen() {
  const { reminders, addReminder, deleteReminder, toggleReminderComplete } =
    useData();
  const { isDark } = useTheme();
  const c = getColors(isDark);
  const cs = useMemo(() => getCommonStyles(c), [isDark]);
  const styles = useMemo(
    () =>
      StyleSheet.create({
        headerArea: {
          backgroundColor: c.surface,
          borderBottomWidth: 1,
          borderBottomColor: c.border,
          paddingTop: Spacing.md,
          paddingBottom: Spacing.md,
        },
        filterRow: {
          flexDirection: "row",
          paddingHorizontal: Spacing.xl,
          gap: Spacing.sm,
        },
        filterTab: {
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.sm,
          borderRadius: Radius.full,
          backgroundColor: c.surfaceVariant,
          gap: Spacing.sm,
        },
        filterTabActive: {
          backgroundColor: c.primary,
        },
        filterText: {
          color: c.textSecondary,
        },
        filterTextActive: {
          color: c.textOnPrimary,
        },
        filterBadge: {
          backgroundColor: c.border,
          borderRadius: Radius.full,
          minWidth: 20,
          height: 20,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: Spacing.xs + 2,
        },
        filterBadgeActive: {
          backgroundColor: "rgba(255,255,255,0.25)",
        },
        filterBadgeText: {
          fontSize: 11,
          fontWeight: "700",
          color: c.textSecondary,
        },
        filterBadgeTextActive: {
          color: c.textOnPrimary,
        },
        pressed: {
          opacity: 0.92,
          transform: [{ scale: 0.995 }],
        },
        overdueCard: {
          borderLeftWidth: 3,
          borderLeftColor: c.error,
        },
        completedCard: {
          opacity: 0.65,
        },
        cardRow: {
          flexDirection: "row",
          alignItems: "flex-start",
        },
        checkbox: {
          width: 24,
          height: 24,
          borderRadius: 12,
          borderWidth: 2,
          borderColor: c.border,
          alignItems: "center",
          justifyContent: "center",
          marginRight: Spacing.md,
          marginTop: 2,
        },
        checkboxChecked: {
          backgroundColor: c.success,
          borderColor: c.success,
        },
        cardContentArea: {
          flex: 1,
        },
        reminderTitle: {
          fontWeight: "600",
          color: c.textPrimary,
          lineHeight: 20,
          marginBottom: Spacing.xs,
        },
        completedTitle: {
          textDecorationLine: "line-through",
          color: c.textMuted,
        },
        reminderDescription: {
          color: c.textSecondary,
          marginBottom: Spacing.sm,
        },
        reminderMeta: {
          flexDirection: "row",
          gap: Spacing.sm,
          flexWrap: "wrap",
        },
        dueDate: {
          color: c.textMuted,
          fontSize: 12,
        },
        overdueDateText: {
          color: c.error,
          fontWeight: "600",
        },
        deleteButton: {
          margin: -Spacing.sm,
        },
        fab: {
          position: "absolute",
          right: Spacing.xl,
          bottom: Spacing.xl,
          backgroundColor: c.primary,
          borderRadius: Radius.lg,
        },
        modalTitle: {
          fontWeight: "700",
          color: c.textPrimary,
          marginBottom: Spacing.xs,
        },
        modalSubtitle: {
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
        pickerButton: {
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.md,
          paddingHorizontal: Spacing.lg,
          paddingVertical: Spacing.md,
          backgroundColor: c.surfaceVariant,
          borderRadius: Radius.md,
          marginBottom: Spacing.md,
          borderWidth: 1,
          borderColor: c.border,
        },
        pickerLabel: {
          fontSize: 11,
          color: c.textMuted,
          marginBottom: 1,
        },
        pickerValue: {
          fontSize: 14,
          color: c.textPrimary,
          fontWeight: "500",
        },
        pickerRow: {
          marginBottom: 0,
        },
        menuContent: {
          backgroundColor: c.surface,
          borderRadius: Radius.md,
        },
        modalButtons: {
          flexDirection: "row",
          gap: Spacing.md,
          marginTop: Spacing.lg,
          marginBottom: Spacing.md,
        },
        cancelButton: {
          flex: 1,
          borderColor: c.border,
          borderRadius: Radius.md,
        },
        addButton: {
          flex: 1.5,
          backgroundColor: c.primary,
          borderRadius: Radius.md,
        },
        buttonContent: {
          paddingVertical: Spacing.xs,
        },
      }),
    [isDark],
  );
  const [modalVisible, setModalVisible] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "active" | "completed"
  >("active");

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState<"date" | "time">("date");
  const [priority, setPriority] = useState<PriorityLevel>("Normal");
  const [category, setCategory] = useState<ReminderCategory>("Personal");
  const [categoryMenuVisible, setCategoryMenuVisible] = useState(false);
  const [priorityMenuVisible, setPriorityMenuVisible] = useState(false);

  const filteredReminders = useMemo(
    () =>
      reminders
        .filter((r) => {
          if (filterStatus === "active") return !r.isCompleted;
          if (filterStatus === "completed") return r.isCompleted;
          return true;
        })
        .sort((a, b) => {
          if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
          return a.dueDate.getTime() - b.dueDate.getTime();
        }),
    [reminders, filterStatus],
  );

  const counts = useMemo(
    () => ({
      active: reminders.filter((r) => !r.isCompleted).length,
      completed: reminders.filter((r) => r.isCompleted).length,
      total: reminders.length,
    }),
    [reminders],
  );

  const handleAdd = () => {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }
    addReminder({
      title: title.trim(),
      description: description.trim() || undefined,
      dueDate,
      priority,
      category,
      isCompleted: false,
    });
    resetForm();
    setModalVisible(false);
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDueDate(new Date());
    setPriority("Normal");
    setCategory("Personal");
  };

  const isOverdue = (r: Reminder) => !r.isCompleted && r.dueDate < new Date();

  const filters: { key: typeof filterStatus; label: string; count: number }[] =
    [
      { key: "active", label: "Active", count: counts.active },
      { key: "all", label: "All", count: counts.total },
      { key: "completed", label: "Done", count: counts.completed },
    ];

  const renderReminder = ({ item }: { item: Reminder }) => {
    const overdue = isOverdue(item);

    return (
      <Pressable
        onPress={() => toggleReminderComplete(item.id)}
        style={({ pressed }) => [
          cs.card,
          overdue && styles.overdueCard,
          item.isCompleted && styles.completedCard,
          pressed && styles.pressed,
        ]}
      >
        <View style={cs.cardContent}>
          <View style={styles.cardRow}>
            {/* Checkbox */}
            <TouchableOpacity
              activeOpacity={0.6}
              onPress={() => toggleReminderComplete(item.id)}
              style={[
                styles.checkbox,
                item.isCompleted && styles.checkboxChecked,
              ]}
            >
              {item.isCompleted && (
                <MaterialCommunityIcons
                  name="check"
                  size={14}
                  color={c.textOnPrimary}
                />
              )}
            </TouchableOpacity>

            {/* Content */}
            <View style={styles.cardContentArea}>
              <Text
                variant="titleSmall"
                style={[
                  styles.reminderTitle,
                  item.isCompleted && styles.completedTitle,
                ]}
                numberOfLines={2}
              >
                {item.title}
              </Text>

              {item.description ? (
                <Text
                  variant="bodySmall"
                  style={styles.reminderDescription}
                  numberOfLines={1}
                >
                  {item.description}
                </Text>
              ) : null}

              <View style={styles.reminderMeta}>
                <PriorityBadge priority={item.priority} size="sm" />
                <CategoryTag category={item.category} showIcon={false} />
              </View>

              <View
                style={[cs.row, { gap: Spacing.xs, marginTop: Spacing.sm }]}
              >
                <MaterialCommunityIcons
                  name={overdue ? "alert-circle-outline" : "clock-outline"}
                  size={13}
                  color={overdue ? c.error : c.textMuted}
                />
                <Text
                  variant="bodySmall"
                  style={[styles.dueDate, overdue && styles.overdueDateText]}
                >
                  {overdue ? "Overdue: " : "Due: "}
                  {format(item.dueDate, "MMM d, yyyy 'at' h:mm a")}
                </Text>
              </View>
            </View>

            {/* Delete */}
            <IconButton
              icon="trash-can-outline"
              size={18}
              iconColor={c.textMuted}
              onPress={() => deleteReminder(item.id)}
              style={styles.deleteButton}
            />
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={cs.screenContainer}>
      {/* Filter Tabs */}
      <View style={styles.headerArea}>
        <View style={styles.filterRow}>
          {filters.map((f) => (
            <TouchableOpacity
              key={f.key}
              activeOpacity={0.7}
              onPress={() => setFilterStatus(f.key)}
              style={[
                styles.filterTab,
                filterStatus === f.key && styles.filterTabActive,
              ]}
            >
              <Text
                variant="labelMedium"
                style={[
                  styles.filterText,
                  filterStatus === f.key && styles.filterTextActive,
                ]}
              >
                {f.label}
              </Text>
              <View
                style={[
                  styles.filterBadge,
                  filterStatus === f.key && styles.filterBadgeActive,
                ]}
              >
                <Text
                  style={[
                    styles.filterBadgeText,
                    filterStatus === f.key && styles.filterBadgeTextActive,
                  ]}
                >
                  {f.count}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* List */}
      <FlatList
        data={filteredReminders}
        renderItem={renderReminder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={cs.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon={
              filterStatus === "completed"
                ? "check-circle-outline"
                : "bell-ring-outline"
            }
            title={
              filterStatus === "active"
                ? "No active reminders"
                : filterStatus === "completed"
                  ? "No completed reminders"
                  : "No reminders yet"
            }
            subtitle="Tap + to create your first reminder"
          />
        }
      />

      {/* FAB */}
      <FAB
        icon="plus"
        style={styles.fab}
        color={c.textOnPrimary}
        onPress={() => setModalVisible(true)}
      />

      {/* Add Reminder Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => {
            setModalVisible(false);
            resetForm();
          }}
          contentContainerStyle={cs.modal}
        >
          <ScrollView
            style={cs.modalPadding}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text variant="titleLarge" style={styles.modalTitle}>
              Add Reminder
            </Text>
            <Text variant="bodyMedium" style={styles.modalSubtitle}>
              Create a new task or deadline
            </Text>

            <TextInput
              label="Title"
              value={title}
              onChangeText={setTitle}
              mode="outlined"
              style={styles.input}
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="format-title" />}
              theme={{ roundness: Radius.md }}
            />

            <TextInput
              label="Description (optional)"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
              outlineStyle={styles.inputOutline}
              left={<TextInput.Icon icon="text" />}
              theme={{ roundness: Radius.md }}
            />

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                if (Platform.OS !== "web") {
                  setDatePickerMode("date");
                  setShowDatePicker(true);
                }
              }}
              style={styles.pickerButton}
            >
              <MaterialCommunityIcons
                name="calendar-clock"
                size={20}
                color={c.primary}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.pickerLabel}>Due Date</Text>
                {Platform.OS === "web" ? (
                  <input
                    type="datetime-local"
                    value={`${dueDate.getFullYear()}-${String(dueDate.getMonth() + 1).padStart(2, "0")}-${String(dueDate.getDate()).padStart(2, "0")}T${String(dueDate.getHours()).padStart(2, "0")}:${String(dueDate.getMinutes()).padStart(2, "0")}`}
                    onChange={(e: any) => {
                      const val = e.target.value;
                      if (val) setDueDate(new Date(val));
                    }}
                    style={{
                      border: "none",
                      background: "transparent",
                      fontSize: 14,
                      fontWeight: "500",
                      color: c.textPrimary,
                      outline: "none",
                      padding: 0,
                      fontFamily: "inherit",
                    }}
                  />
                ) : (
                  <Text style={styles.pickerValue}>
                    {format(dueDate, "MMM d, yyyy 'at' h:mm a")}
                  </Text>
                )}
              </View>
              {Platform.OS !== "web" && (
                <MaterialCommunityIcons
                  name="chevron-right"
                  size={20}
                  color={c.textMuted}
                />
              )}
            </TouchableOpacity>

            {/* DateTimePicker moved outside Modal for Android compatibility */}

            <View style={styles.pickerRow}>
              <Menu
                visible={categoryMenuVisible}
                onDismiss={() => setCategoryMenuVisible(false)}
                contentStyle={styles.menuContent}
                anchor={
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setCategoryMenuVisible(true)}
                    style={[styles.pickerButton, { flex: 1 }]}
                  >
                    <MaterialCommunityIcons
                      name="tag-outline"
                      size={20}
                      color={c.primary}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerLabel}>Category</Text>
                      <Text style={styles.pickerValue}>{category}</Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-down"
                      size={20}
                      color={c.textMuted}
                    />
                  </TouchableOpacity>
                }
              >
                {CATEGORIES.map((cat) => (
                  <Menu.Item
                    key={cat}
                    onPress={() => {
                      setCategory(cat);
                      setCategoryMenuVisible(false);
                    }}
                    title={cat}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.pickerRow}>
              <Menu
                visible={priorityMenuVisible}
                onDismiss={() => setPriorityMenuVisible(false)}
                contentStyle={styles.menuContent}
                anchor={
                  <TouchableOpacity
                    activeOpacity={0.7}
                    onPress={() => setPriorityMenuVisible(true)}
                    style={[styles.pickerButton, { flex: 1 }]}
                  >
                    <MaterialCommunityIcons
                      name="flag-outline"
                      size={20}
                      color={c.primary}
                    />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.pickerLabel}>Priority</Text>
                      <Text style={styles.pickerValue}>{priority}</Text>
                    </View>
                    <MaterialCommunityIcons
                      name="chevron-down"
                      size={20}
                      color={c.textMuted}
                    />
                  </TouchableOpacity>
                }
              >
                {PRIORITIES.map((pri) => (
                  <Menu.Item
                    key={pri}
                    onPress={() => {
                      setPriority(pri);
                      setPriorityMenuVisible(false);
                    }}
                    title={pri}
                  />
                ))}
              </Menu>
            </View>

            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={styles.cancelButton}
                contentStyle={styles.buttonContent}
                textColor={c.textSecondary}
              >
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleAdd}
                style={styles.addButton}
                contentStyle={styles.buttonContent}
              >
                Add Reminder
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* DateTimePicker rendered outside Modal to avoid Android crash */}
      {showDatePicker && Platform.OS !== "web" && DateTimePicker && (
        <DateTimePicker
          value={dueDate}
          mode={Platform.OS === "ios" ? "datetime" : datePickerMode}
          display={Platform.OS === "android" ? "default" : "spinner"}
          onChange={(_event: any, selectedDate?: Date) => {
            if (Platform.OS === "android") {
              if (_event.type === "dismissed") {
                setShowDatePicker(false);
                setDatePickerMode("date");
                return;
              }
              if (datePickerMode === "date" && selectedDate) {
                setDueDate(selectedDate);
                setDatePickerMode("time");
              } else if (datePickerMode === "time") {
                if (selectedDate) setDueDate(selectedDate);
                setShowDatePicker(false);
                setDatePickerMode("date");
              }
            } else {
              // iOS
              if (selectedDate) setDueDate(selectedDate);
              setShowDatePicker(Platform.OS === "ios");
            }
          }}
        />
      )}
    </View>
  );
}
