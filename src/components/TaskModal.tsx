import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';
import type { TaskBucket, TaskCategory, TaskItem, TaskPriority } from '../types';

interface TaskModalProps {
  visible: boolean;
  editingTask: TaskItem | null;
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
const CATEGORIES: TaskCategory[] = ['Work', 'Personal', 'Health', 'Learning', 'Others'];

export const TaskModal: React.FC<TaskModalProps> = ({
  visible,
  editingTask,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('03:00 PM');
  const [priority, setPriority] = useState<TaskPriority>('Medium');
  const [bucket, setBucket] = useState<TaskBucket>('today');
  const [category, setCategory] = useState<TaskCategory>('Work');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setTime(editingTask.time);
      setPriority(editingTask.priority);
      setBucket(editingTask.bucket === 'completed' ? 'today' : editingTask.bucket);
      setCategory(editingTask.category);
      setCompleted(editingTask.completed);
    } else {
      setTitle('');
      setTime('03:00 PM');
      setPriority('Medium');
      setBucket('today');
      setCategory('Work');
      setCompleted(false);
    }
  }, [editingTask, visible]);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    if (editingTask) {
      onUpdate(editingTask.id, { title: trimmed, time: time.trim() || 'Today', priority, bucket, category, completed });
    } else {
      onCreate({ title: trimmed, time: time.trim() || 'Today', priority, bucket, category });
    }
    onClose();
  };

  return (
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

        <Text style={[styles.label, { color: theme.textSecondary }]}>Time / Due</Text>
        <TextInput
          value={time}
          onChangeText={setTime}
          placeholder="03:00 PM"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
          ]}
        />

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

        <Text style={[styles.label, { color: theme.textSecondary }]}>Category</Text>
        <View style={styles.wrapRow}>
          {CATEGORIES.map(c => {
            const active = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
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
  );
};

const styles = StyleSheet.create({
  form: { gap: 10 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  row: { flexDirection: 'row', gap: 8 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  smallChip: {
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
