import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import {
  formatDateShort,
  formatTime12h,
  NativeDateTimePicker,
  parseTimeToDate,
} from './NativeDateTimePicker';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import { DEFAULT_CATEGORIES } from '../data/seedData';
import type { TaskBucket, TaskCategory, TaskItem, TaskPriority } from '../types';

interface TaskModalProps {
  visible: boolean;
  editingTask: TaskItem | null;
  categories: string[];
  onAddCategory: (name: string) => boolean;
  onDeleteCategory: (name: string) => void;
  onClose: () => void;
  onCreate: (task: Omit<TaskItem, 'id' | 'completed'>) => void;
  onUpdate: (id: string, updates: Partial<TaskItem>) => void;
  onDelete: (id: string) => void;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];
const BUCKETS: { id: TaskBucket; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'upcoming', label: 'Upcoming' },
];

export const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  editingTask,
  categories,
  onAddCategory,
  onDeleteCategory,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [dateObj, setDateObj] = useState<Date>(new Date());
  const [timeObj, setTimeObj] = useState<Date>(parseTimeToDate('03:00 PM'));
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [bucket, setBucket] = useState<TaskBucket>('today');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [completed, setCompleted] = useState(false);

  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      const base = new Date();
      if (editingTask.time.toLowerCase().includes('tomorrow') || editingTask.bucket === 'upcoming') {
        base.setDate(base.getDate() + 1);
      }
      setDateObj(base);
      setTimeObj(parseTimeToDate(editingTask.time, base));
      setPriority(editingTask.priority);
      setBucket(editingTask.bucket === 'completed' ? 'today' : editingTask.bucket);
      setCategory(editingTask.category);
      setCompleted(editingTask.completed);
    } else {
      const now = new Date();
      setTitle('');
      setDateObj(now);
      setTimeObj(parseTimeToDate('03:00 PM', now));
      setPriority('Medium');
      setBucket('today');
      setCategory(categories[0] ?? 'Work');
      setCompleted(false);
    }
    setAddingCat(false);
    setNewCatName('');
  }, [editingTask, visible]);

  const dateLabel = formatDateShort(dateObj);
  const timeLabel = formatTime12h(timeObj);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const displayTime = dateLabel === 'Today' ? timeLabel : `${dateLabel}, ${timeLabel}`;
    if (editingTask) {
      onUpdate(editingTask.id, { title: trimmed, time: displayTime, priority, bucket, category, completed });
    } else {
      onCreate({ title: trimmed, time: displayTime, priority, bucket, category });
    }
    onClose();
  };

  const handleCreateCategory = () => {
    const clean = newCatName.trim();
    if (!clean) return;
    if (onAddCategory(clean)) {
      setCategory(clean);
      setNewCatName('');
      setAddingCat(false);
    }
  };

  return (
    <>
      <BottomSheetModal
        visible={visible}
        title={editingTask ? 'Edit Task' : 'Add New Task'}
        onClose={onClose}>
        <View style={styles.form}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Task Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Prepare sprint slides"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
            ]}
          />

          {/* Separate Date & Time fields — each opens its own native picker */}
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Date</Text>
              <Pressable
                onPress={() => setDatePickerOpen(true)}
                style={[
                  styles.pickerField,
                  { backgroundColor: theme.inputBg, borderColor: theme.border },
                ]}>
                <AppIcon name="calendar-outline" size={16} color={theme.brand} />
                <Text style={[styles.pickerValue, { color: theme.textPrimary }]}>{dateLabel}</Text>
              </Pressable>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Time</Text>
              <Pressable
                onPress={() => setTimePickerOpen(true)}
                style={[
                  styles.pickerField,
                  { backgroundColor: theme.inputBg, borderColor: theme.border },
                ]}>
                <AppIcon name="time-outline" size={16} color={theme.brand} />
                <Text style={[styles.pickerValue, { color: theme.textPrimary }]}>{timeLabel}</Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.label, { color: theme.textSecondary }]}>Priority</Text>
          <View style={styles.row}>
            {PRIORITIES.map(p => {
              const active = priority === p;
              return (
                <Pressable
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.brand : theme.inputBg,
                      borderColor: active ? theme.brand : theme.border,
                    },
                  ]}>
                  <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                    {p}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { color: theme.textSecondary }]}>Schedule</Text>
          <View style={styles.row}>
            {BUCKETS.map(b => {
              const active = bucket === b.id;
              return (
                <Pressable
                  key={b.id}
                  onPress={() => setBucket(b.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.brand : theme.inputBg,
                      borderColor: active ? theme.brand : theme.border,
                    },
                  ]}>
                  <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                    {b.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.catHeader}>
            <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
            <Pressable onPress={() => setAddingCat(v => !v)}>
              <Text style={[styles.addCatLink, { color: theme.brand }]}>
                {addingCat ? 'Cancel' : '+ New Category'}
              </Text>
            </Pressable>
          </View>

          {addingCat && (
            <View style={styles.newCatRow}>
              <TextInput
                value={newCatName}
                onChangeText={setNewCatName}
                placeholder="Category name (e.g., Coding)"
                placeholderTextColor={theme.textMuted}
                autoFocus
                style={[
                  styles.newCatInput,
                  { backgroundColor: theme.inputBg, borderColor: theme.brand, color: theme.textPrimary },
                ]}
              />
              <Pressable
                onPress={handleCreateCategory}
                style={[styles.newCatBtn, { backgroundColor: theme.brand }]}>
                <Text style={styles.newCatBtnText}>Add</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.wrapRow}>
            {categories.map(c => {
              const active = category === c;
              const isCustom = !DEFAULT_CATEGORIES.includes(c);
              return (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  onLongPress={() => {
                    if (isCustom) onDeleteCategory(c);
                  }}
                  style={[
                    styles.smallChip,
                    {
                      backgroundColor: active ? theme.brand : theme.inputBg,
                      borderColor: active ? theme.brand : theme.border,
                    },
                  ]}>
                  <Text style={[styles.chipText, { color: active ? '#FFF' : theme.textSecondary }]}>
                    {c}
                  </Text>
                  {isCustom && (
                    <Pressable
                      hitSlop={6}
                      onPress={() => {
                        onDeleteCategory(c);
                        if (category === c) setCategory('Work');
                      }}>
                      <AppIcon name="close" size={12} color={active ? '#FFF' : theme.textMuted} />
                    </Pressable>
                  )}
                </Pressable>
              );
            })}
          </View>

          {editingTask && (
            <View style={[styles.switchRow, { backgroundColor: theme.inputBg }]}>
              <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>Mark as Completed</Text>
              <Switch
                value={completed}
                onValueChange={setCompleted}
                trackColor={{ false: theme.border, true: theme.brand }}
                thumbColor="#FFFFFF"
              />
            </View>
          )}

          <View style={styles.actions}>
            {editingTask && (
              <Pressable
                onPress={() => {
                  onDelete(editingTask.id);
                  onClose();
                }}
                style={[styles.deleteBtn, { backgroundColor: 'rgba(239,68,68,0.14)' }]}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleSubmit}
              style={[styles.saveBtn, { backgroundColor: theme.brand }]}>
              <Text style={styles.saveText}>{editingTask ? 'Update Task' : 'Save Task'}</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheetModal>

      <NativeDateTimePicker
        visible={datePickerOpen}
        mode="date"
        title="Select Due Date"
        value={dateObj}
        onClose={() => setDatePickerOpen(false)}
        onConfirm={d => {
          setDateObj(d);
          setBucket(formatDateShort(d) === 'Today' ? 'today' : 'upcoming');
        }}
      />

      <NativeDateTimePicker
        visible={timePickerOpen}
        mode="time"
        title="Select Due Time"
        value={timeObj}
        onClose={() => setTimePickerOpen(false)}
        onConfirm={d => setTimeObj(d)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  form: { gap: 10 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 2, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  pickerField: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pickerValue: { fontSize: 13.5, fontWeight: '600' },
  row: { flexDirection: 'row', gap: 10 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  addCatLink: { fontSize: 12, fontWeight: '700' },
  newCatRow: { flexDirection: 'row', gap: 8 },
  newCatInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  newCatBtn: { borderRadius: 12, paddingHorizontal: 16, justifyContent: 'center' },
  newCatBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '700' },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  smallChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipText: { fontSize: 12.5, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    marginTop: 4,
  },
  switchLabel: { fontSize: 13, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 10, marginTop: 10 },
  deleteBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 999,
    justifyContent: 'center',
  },
  deleteText: { color: '#EF4444', fontWeight: '700', fontSize: 14 },
  saveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
