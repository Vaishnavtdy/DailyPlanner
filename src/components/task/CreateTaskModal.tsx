import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';
import { ActivityIndicator, IconButton, Text } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppTheme } from '../../theme';
import type { Priority, Task, TaskCategory } from '../../types';
import { useAppTheme } from '../../hooks/useAppTheme';
import { CustomInput } from '../common';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const MAX_DESCRIPTION_LENGTH = 280;

type PickerTarget = 'date' | 'time' | 'reminderTime';

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: '#2ECC71' },
  { value: 'medium', label: 'Medium', color: '#F4B400' },
  { value: 'high', label: 'High', color: '#EB5757' },
];

const CATEGORY_OPTIONS: { value: TaskCategory; label: string; emoji: string }[] = [
  { value: 'work', label: 'Work', emoji: '💼' },
  { value: 'personal', label: 'Personal', emoji: '👤' },
  { value: 'health', label: 'Health', emoji: '💪' },
  { value: 'study', label: 'Study', emoji: '📚' },
  { value: 'other', label: 'Other', emoji: '📌' },
];

const TASK_COLORS = [
  '#4F6BFE', '#00BFA6', '#FF8A65', '#EB5757',
  '#F4B400', '#2ECC71', '#9B59B6', '#3498DB',
];

export interface TaskFormData {
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
  dueTime?: string;
  category?: TaskCategory;
  color?: string;
  reminderEnabled: boolean;
  reminderTime?: string;
}

interface Props {
  visible: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
  onDelete?: () => void;
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatDisplayDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatDisplayTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}

function timeStringToDate(hhmm?: string): Date {
  const d = new Date();
  if (hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    d.setHours(h, m, 0, 0);
  }
  return d;
}

function dateToTimeString(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function CreateTaskModal({ visible, editingTask, onClose, onSubmit, onDelete }: Props) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string | undefined>();
  const [dueTime, setDueTime] = useState<string | undefined>();
  const [category, setCategory] = useState<TaskCategory | undefined>();
  const [color, setColor] = useState<string | undefined>();
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState<string | undefined>();
  const [isSaving, setIsSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Picker state
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [pickerDate, setPickerDate] = useState(new Date());

  const resetForm = useCallback(() => {
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate(undefined);
    setDueTime(undefined);
    setCategory(undefined);
    setColor(undefined);
    setReminderEnabled(false);
    setReminderTime(undefined);
  }, []);

  useEffect(() => {
    if (visible) {
      setSubmitError(null);
      if (editingTask) {
        setTitle(editingTask.title);
        setDescription(editingTask.description ?? '');
        setPriority(editingTask.priority);
        setDueDate(editingTask.dueDate);
        setDueTime(editingTask.dueTime);
        setCategory(editingTask.category);
        setColor(editingTask.color);
        setReminderEnabled(editingTask.reminderEnabled);
        setReminderTime(editingTask.reminderTime);
      } else {
        resetForm();
      }
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        damping: 22,
        stiffness: 280,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 240,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, editingTask, resetForm, slideAnim]);

  const reminderValidationError = useMemo((): string | null => {
    if (!reminderEnabled || !reminderTime || !dueDate || !dueTime) return null;
    const due = new Date(`${dueDate}T${dueTime}`);
    const reminder = new Date(`${dueDate}T${reminderTime}`);
    return reminder >= due ? 'Reminder must be set before due time' : null;
  }, [reminderEnabled, reminderTime, dueDate, dueTime]);

  const canSubmit = title.trim().length > 0 && !isSaving && !reminderValidationError;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSaving(true);
    setSubmitError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        dueDate,
        dueTime,
        category,
        color,
        reminderEnabled,
        reminderTime: reminderEnabled ? reminderTime : undefined,
      });
      onClose();
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const openPicker = (target: PickerTarget) => {
    if (target === 'date') {
      setPickerDate(dueDate ? new Date(dueDate) : new Date());
    } else if (target === 'time') {
      setPickerDate(timeStringToDate(dueTime));
    } else {
      setPickerDate(timeStringToDate(reminderTime));
    }
    setPickerTarget(target);
  };

  const applyPickerValue = useCallback(
    (d: Date, target: PickerTarget) => {
      if (target === 'date') {
        setDueDate(d.toISOString().split('T')[0]);
      } else if (target === 'time') {
        setDueTime(dateToTimeString(d));
      } else {
        setReminderTime(dateToTimeString(d));
      }
    },
    [],
  );

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPickerTarget(null);
      if (event.type !== 'dismissed' && selected && pickerTarget) {
        applyPickerValue(selected, pickerTarget);
      }
      return;
    }
    if (selected) setPickerDate(selected);
  };

  const s = useMemo(() => createStyles(theme), [theme]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={StyleSheet.absoluteFill}>
        {/* Backdrop */}
        <Pressable style={s.backdrop} onPress={onClose} />

        {/* Sheet */}
        <Animated.View style={[s.sheet, { transform: [{ translateY: slideAnim }] }]}>
          {/* Handle */}
          <View style={s.handleBar}>
            <View style={[s.handle, { backgroundColor: theme.custom.border }]} />
          </View>

          {/* Header */}
          <View style={s.header}>
            <Text style={[theme.typography.headingMedium, { color: theme.custom.textPrimary }]}>
              {editingTask ? 'Edit Task' : 'New Task'}
            </Text>
            <IconButton
              icon="close"
              size={20}
              onPress={onClose}
              iconColor={theme.custom.textSecondary}
              style={s.closeBtn}
            />
          </View>

          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={insets.bottom + 20}
          >
            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={s.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* ── Title ────────────────────────────────────────────── */}
              <CustomInput
                label="Task Title *"
                value={title}
                onChangeText={setTitle}
                placeholder="What do you need to do?"
                icon="format-title"
              />

              {/* ── Priority ─────────────────────────────────────────── */}
              <View style={s.fieldBlock}>
                <Text style={[theme.typography.labelLarge, s.fieldLabel, { color: theme.custom.textSecondary }]}>
                  Priority
                </Text>
                <View style={s.chipRow}>
                  {PRIORITY_OPTIONS.map((opt) => {
                    const active = priority === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setPriority(opt.value)}
                        style={[
                          s.priorityChip,
                          {
                            borderColor: active ? opt.color : theme.custom.border,
                            backgroundColor: active ? opt.color + '1A' : 'transparent',
                          },
                        ]}
                      >
                        <View style={[s.priorityDot, { backgroundColor: opt.color }]} />
                        <Text
                          style={[
                            theme.typography.labelLarge,
                            { color: active ? opt.color : theme.custom.textSecondary },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* ── Description ──────────────────────────────────────── */}
              <View>
                <CustomInput
                  label="Description"
                  value={description}
                  onChangeText={(t) => setDescription(t.slice(0, MAX_DESCRIPTION_LENGTH))}
                  placeholder="Add details (optional)"
                  icon="text-long"
                  multiline
                  numberOfLines={3}
                />
                <Text
                  style={[
                    theme.typography.labelSmall,
                    s.charCount,
                    { color: description.length >= MAX_DESCRIPTION_LENGTH ? theme.colors.error : theme.custom.textDisabled },
                  ]}
                >
                  {description.length}/{MAX_DESCRIPTION_LENGTH}
                </Text>
              </View>

              {/* ── Due Date ─────────────────────────────────────────── */}
              <View style={s.fieldBlock}>
                <Text style={[theme.typography.labelLarge, s.fieldLabel, { color: theme.custom.textSecondary }]}>
                  Due Date
                </Text>
                <Pressable
                  onPress={() => openPicker('date')}
                  style={[s.selectorCard, { backgroundColor: theme.custom.card, borderColor: theme.custom.border }]}
                >
                  <View style={s.selectorIcon}>
                    <IconButton icon="calendar-outline" size={18} iconColor={theme.colors.primary} style={s.iconBtn} />
                  </View>
                  <Text
                    style={[
                      theme.typography.bodyMedium,
                      { flex: 1, color: dueDate ? theme.custom.textPrimary : theme.custom.placeholder },
                    ]}
                  >
                    {dueDate ? formatDisplayDate(dueDate) : 'Select date (optional)'}
                  </Text>
                  {dueDate && (
                    <IconButton
                      icon="close-circle-outline"
                      size={16}
                      iconColor={theme.custom.textDisabled}
                      onPress={() => { setDueDate(undefined); setDueTime(undefined); }}
                      style={s.iconBtn}
                    />
                  )}
                </Pressable>
              </View>

              {/* ── Due Time (conditional on due date) ───────────────── */}
              {dueDate && (
                <View style={s.fieldBlock}>
                  <Text style={[theme.typography.labelLarge, s.fieldLabel, { color: theme.custom.textSecondary }]}>
                    Due Time
                  </Text>
                  <Pressable
                    onPress={() => openPicker('time')}
                    style={[s.selectorCard, { backgroundColor: theme.custom.card, borderColor: theme.custom.border }]}
                  >
                    <View style={s.selectorIcon}>
                      <IconButton icon="clock-outline" size={18} iconColor={theme.colors.primary} style={s.iconBtn} />
                    </View>
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        { flex: 1, color: dueTime ? theme.custom.textPrimary : theme.custom.placeholder },
                      ]}
                    >
                      {dueTime ? formatDisplayTime(dueTime) : 'Select time (optional)'}
                    </Text>
                    {dueTime && (
                      <IconButton
                        icon="close-circle-outline"
                        size={16}
                        iconColor={theme.custom.textDisabled}
                        onPress={() => setDueTime(undefined)}
                        style={s.iconBtn}
                      />
                    )}
                  </Pressable>
                </View>
              )}

              {/* ── Category ─────────────────────────────────────────── */}
              <View style={s.fieldBlock}>
                <Text style={[theme.typography.labelLarge, s.fieldLabel, { color: theme.custom.textSecondary }]}>
                  Category
                </Text>
                <View style={s.chipRow}>
                  {CATEGORY_OPTIONS.map((opt) => {
                    const active = category === opt.value;
                    return (
                      <Pressable
                        key={opt.value}
                        onPress={() => setCategory(active ? undefined : opt.value)}
                        style={[
                          s.categoryChip,
                          {
                            borderColor: active ? theme.colors.primary : theme.custom.border,
                            backgroundColor: active ? theme.colors.primaryContainer : 'transparent',
                          },
                        ]}
                      >
                        <Text style={s.categoryEmoji}>{opt.emoji}</Text>
                        <Text
                          style={[
                            theme.typography.labelSmall,
                            { color: active ? theme.colors.primary : theme.custom.textSecondary },
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* ── Color ────────────────────────────────────────────── */}
              <View style={s.fieldBlock}>
                <Text style={[theme.typography.labelLarge, s.fieldLabel, { color: theme.custom.textSecondary }]}>
                  Color
                </Text>
                <View style={s.colorRow}>
                  {TASK_COLORS.map((c) => {
                    const active = color === c;
                    return (
                      <Pressable
                        key={c}
                        onPress={() => setColor(active ? undefined : c)}
                        style={[
                          s.colorSwatch,
                          { backgroundColor: c },
                          active && s.colorSwatchActive,
                        ]}
                      >
                        {active && (
                          <View style={s.colorCheck}>
                            <Text style={s.colorCheckIcon}>✓</Text>
                          </View>
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* ── Reminder Toggle ───────────────────────────────────── */}
              <View
                style={[
                  s.reminderRow,
                  {
                    backgroundColor: theme.custom.card,
                    borderColor: theme.custom.border,
                  },
                ]}
              >
                <View style={s.reminderLeft}>
                  <IconButton icon="bell-outline" size={18} iconColor={theme.colors.primary} style={s.iconBtn} />
                  <View>
                    <Text style={[theme.typography.bodyMedium, { color: theme.custom.textPrimary }]}>
                      Reminder
                    </Text>
                    <Text style={[theme.typography.bodySmall, { color: theme.custom.textSecondary }]}>
                      Get notified before this task
                    </Text>
                  </View>
                </View>
                <Switch
                  value={reminderEnabled}
                  onValueChange={setReminderEnabled}
                  trackColor={{ false: theme.custom.border, true: theme.colors.primaryContainer }}
                  thumbColor={reminderEnabled ? theme.colors.primary : theme.custom.textDisabled}
                />
              </View>

              {/* ── Reminder Time (conditional) ───────────────────────── */}
              {reminderEnabled && (
                <View style={s.fieldBlock}>
                  <Pressable
                    onPress={() => openPicker('reminderTime')}
                    style={[
                      s.selectorCard,
                      {
                        backgroundColor: theme.custom.card,
                        borderColor: reminderValidationError ? theme.colors.error : theme.custom.border,
                      },
                    ]}
                  >
                    <View style={s.selectorIcon}>
                      <IconButton icon="alarm" size={18} iconColor={theme.colors.primary} style={s.iconBtn} />
                    </View>
                    <Text
                      style={[
                        theme.typography.bodyMedium,
                        { flex: 1, color: reminderTime ? theme.custom.textPrimary : theme.custom.placeholder },
                      ]}
                    >
                      {reminderTime ? formatDisplayTime(reminderTime) : 'Select reminder time'}
                    </Text>
                  </Pressable>
                  {reminderValidationError && (
                    <Text
                      style={[
                        theme.typography.labelSmall,
                        { color: theme.colors.error, marginTop: 4, marginLeft: 4 },
                      ]}
                    >
                      {reminderValidationError}
                    </Text>
                  )}
                </View>
              )}

              {/* ── Delete (edit mode only) ───────────────────────────── */}
              {editingTask && onDelete && (
                <Pressable
                  onPress={onDelete}
                  style={[s.deleteBtn, { borderColor: theme.colors.error }]}
                >
                  <IconButton icon="trash-can-outline" size={18} iconColor={theme.colors.error} style={s.iconBtn} />
                  <Text style={[theme.typography.labelLarge, { color: theme.colors.error }]}>
                    Delete Task
                  </Text>
                </Pressable>
              )}

              <View style={{ height: 8 }} />
            </ScrollView>

            {/* ── Sticky Footer ─────────────────────────────────────── */}
            <View
              style={[
                s.footer,
                {
                  paddingBottom: insets.bottom + 16,
                  backgroundColor: theme.colors.surface,
                  borderTopColor: theme.custom.border,
                },
              ]}
            >
              {submitError && (
                <View
                  style={[
                    s.errorBanner,
                    { backgroundColor: theme.colors.errorContainer },
                  ]}
                >
                  <Text
                    style={[theme.typography.labelSmall, { color: theme.colors.onErrorContainer }]}
                    numberOfLines={2}
                  >
                    {submitError}
                  </Text>
                </View>
              )}
              <View style={s.footerBtns}>
              <Pressable
                onPress={onClose}
                style={[s.footerBtn, s.cancelBtn, { borderColor: theme.custom.border }]}
              >
                <Text style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}>
                  Cancel
                </Text>
              </Pressable>
              <Pressable
                onPress={handleSubmit}
                disabled={!canSubmit}
                style={[
                  s.footerBtn,
                  s.submitBtn,
                  { backgroundColor: canSubmit ? theme.colors.primary : theme.custom.border },
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator size={16} color={theme.colors.onPrimary} />
                ) : (
                  <Text
                    style={[
                      theme.typography.labelLarge,
                      { color: canSubmit ? theme.colors.onPrimary : theme.custom.textDisabled },
                    ]}
                  >
                    {editingTask ? 'Save Changes' : 'Create Task'}
                  </Text>
                )}
              </Pressable>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>

      {/* ── iOS Date/Time Picker Sheet ─────────────────────────────── */}
      {Platform.OS === 'ios' && pickerTarget !== null && (
        <Modal transparent animationType="fade" onRequestClose={() => setPickerTarget(null)}>
          <Pressable
            style={[s.pickerBackdrop]}
            onPress={() => setPickerTarget(null)}
          />
          <View
            style={[
              s.pickerSheet,
              { backgroundColor: theme.colors.surface, paddingBottom: insets.bottom },
            ]}
          >
            <View style={[s.pickerHeader, { borderBottomColor: theme.custom.border }]}>
              <Pressable onPress={() => setPickerTarget(null)}>
                <Text style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}>
                  Cancel
                </Text>
              </Pressable>
              <Text style={[theme.typography.labelLarge, { color: theme.custom.textPrimary }]}>
                {pickerTarget === 'date' ? 'Select Date' : 'Select Time'}
              </Text>
              <Pressable
                onPress={() => {
                  if (pickerTarget) applyPickerValue(pickerDate, pickerTarget);
                  setPickerTarget(null);
                }}
              >
                <Text style={[theme.typography.labelLarge, { color: theme.colors.primary }]}>
                  Done
                </Text>
              </Pressable>
            </View>
            <DateTimePicker
              value={pickerDate}
              mode={pickerTarget === 'date' ? 'date' : 'time'}
              display="spinner"
              onChange={handlePickerChange}
              minimumDate={pickerTarget === 'date' ? new Date() : undefined}
              style={{ backgroundColor: theme.colors.surface }}
            />
          </View>
        </Modal>
      )}

      {/* ── Android Date/Time Picker (native dialog) ────────────────── */}
      {Platform.OS === 'android' && pickerTarget !== null && (
        <DateTimePicker
          value={pickerDate}
          mode={pickerTarget === 'date' ? 'date' : 'time'}
          display="default"
          onChange={handlePickerChange}
          minimumDate={pickerTarget === 'date' ? new Date() : undefined}
        />
      )}
    </Modal>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────

function createStyles(theme: AppTheme) {
  return StyleSheet.create({
    backdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: theme.colors.backdrop,
    },
    sheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      height: SCREEN_HEIGHT * 0.93,
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
      overflow: 'hidden',
    },
    handleBar: {
      alignItems: 'center',
      paddingTop: 12,
      paddingBottom: 4,
    },
    handle: {
      width: 36,
      height: 4,
      borderRadius: 2,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 4,
    },
    closeBtn: {
      margin: 0,
    },
    scrollContent: {
      paddingHorizontal: 16,
      paddingTop: 8,
      paddingBottom: 16,
      gap: 16,
    },
    fieldBlock: {
      gap: 8,
    },
    fieldLabel: {
      marginLeft: 2,
    },
    // Priority chips
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    priorityChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: 20,
      borderWidth: 1.5,
    },
    priorityDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    // Category chips
    categoryChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 16,
      borderWidth: 1.5,
    },
    categoryEmoji: {
      fontSize: 13,
    },
    // Color swatches
    colorRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 10,
    },
    colorSwatch: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    colorSwatchActive: {
      borderWidth: 2.5,
      borderColor: '#fff',
      shadowColor: '#000',
      shadowOpacity: 0.25,
      shadowRadius: 4,
      shadowOffset: { width: 0, height: 2 },
      elevation: 4,
    },
    colorCheck: {
      width: 16,
      height: 16,
      borderRadius: 8,
      backgroundColor: 'rgba(0,0,0,0.35)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    colorCheckIcon: {
      color: '#fff',
      fontSize: 10,
      fontWeight: '700',
    },
    // Selector cards (date, time, reminder)
    selectorCard: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 12,
      borderWidth: 1,
      minHeight: 52,
    },
    selectorIcon: {
      marginLeft: 4,
    },
    iconBtn: {
      margin: 0,
    },
    // Reminder row
    reminderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderRadius: 12,
      borderWidth: 1,
      paddingRight: 16,
      paddingVertical: 4,
    },
    reminderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      gap: 4,
      marginLeft: 4,
    },
    // Char count
    charCount: {
      textAlign: 'right',
      marginTop: -4,
      marginRight: 4,
    },
    // Delete
    deleteBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 12,
      borderWidth: 1.5,
      paddingVertical: 12,
      marginTop: 4,
    },
    // Footer
    footer: {
      paddingHorizontal: 16,
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      gap: 8,
    },
    errorBanner: {
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    footerBtns: {
      flexDirection: 'row',
      gap: 12,
    },
    footerBtn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelBtn: {
      borderWidth: 1.5,
    },
    submitBtn: {},
    // iOS picker sheet
    pickerBackdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.35)',
    },
    pickerSheet: {
      borderTopLeftRadius: 16,
      borderTopRightRadius: 16,
    },
    pickerHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 14,
      borderBottomWidth: StyleSheet.hairlineWidth,
    },
  });
}
