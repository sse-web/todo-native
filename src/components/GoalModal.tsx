import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import type { AccentColor, GoalItem } from '../types';

interface GoalModalProps {
  visible: boolean;
  editingGoal: GoalItem | null;
  onClose: () => void;
  onCreate: (goal: Omit<GoalItem, 'id' | 'done'>) => void;
  onUpdate: (id: string, updates: Partial<GoalItem>) => void;
  onStep: (id: string, delta: number) => void;
  onDelete: (id: string) => void;
}

const COLOR_OPTIONS: AccentColor[] = ['indigo', 'emerald', 'amber', 'sky', 'rose'];

export const GoalModal: React.FC<GoalModalProps> = ({
  visible,
  editingGoal,
  onClose,
  onCreate,
  onUpdate,
  onStep,
  onDelete,
}) => {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [total, setTotal] = useState('5');
  const [color, setColor] = useState<AccentColor>('indigo');

  useEffect(() => {
    if (editingGoal) {
      setTitle(editingGoal.title);
      setTotal(String(editingGoal.total));
      setColor(editingGoal.color);
    } else {
      setTitle('');
      setTotal('5');
      setColor('indigo');
    }
  }, [editingGoal?.id, visible]);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const parsedTotal = Math.max(1, parseInt(total, 10) || 5);
    if (editingGoal) {
      onUpdate(editingGoal.id, { title: trimmed, total: parsedTotal, color });
    } else {
      onCreate({ title: trimmed, total: parsedTotal, icon: 'sparkles-outline', color });
    }
    onClose();
  };

  const pct = editingGoal
    ? Math.round((editingGoal.done / Math.max(editingGoal.total, 1)) * 100)
    : 0;

  return (
    <BottomSheetModal
      visible={visible}
      title={editingGoal ? 'Edit & Track Goal' : 'Create Goal'}
      onClose={onClose}>
      <View style={styles.form}>
        {editingGoal && (
          <View style={[styles.stepperCard, { backgroundColor: theme.inputBg }]}>
            <View style={styles.stepperHeader}>
              <Text style={[styles.stepperText, { color: theme.textPrimary }]}>
                {editingGoal.done} of {editingGoal.total} milestones
              </Text>
              <Text style={[styles.stepperText, { color: theme.brand }]}>{pct}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.border }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${pct}%`, backgroundColor: ACCENT_MAP[editingGoal.color].solid },
                ]}
              />
            </View>
            <View style={styles.twoCol}>
              <Pressable
                onPress={() => onStep(editingGoal.id, -1)}
                style={[styles.stepBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <Text style={[styles.stepBtnText, { color: theme.textPrimary }]}>-1 Step</Text>
              </Pressable>
              <Pressable
                onPress={() => onStep(editingGoal.id, 1)}
                style={[styles.stepBtn, { backgroundColor: theme.brand, borderColor: theme.brand }]}>
                <Text style={[styles.stepBtnText, { color: '#FFFFFF' }]}>+1 Step</Text>
              </Pressable>
            </View>
          </View>
        )}

        <Text style={[styles.label, { color: theme.textSecondary }]}>Goal Name</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Launch Side Project"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Total Milestones</Text>
        <TextInput
          value={total}
          onChangeText={setTotal}
          keyboardType="number-pad"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
          ]}
        />

        <Text style={[styles.label, { color: theme.textSecondary }]}>Color Theme</Text>
        <View style={styles.colorRow}>
          {COLOR_OPTIONS.map(c => (
            <Pressable
              key={c}
              onPress={() => setColor(c)}
              style={[
                styles.colorDot,
                {
                  backgroundColor: ACCENT_MAP[c].solid,
                  borderWidth: color === c ? 3 : 0,
                  borderColor: theme.textPrimary,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          {editingGoal && (
            <Pressable
              onPress={() => {
                onDelete(editingGoal.id);
                onClose();
              }}
              style={[styles.deleteBtn, { backgroundColor: 'rgba(239,68,68,0.14)' }]}>
              <Text style={styles.deleteText}>Delete</Text>
            </Pressable>
          )}
          <Pressable
            onPress={handleSubmit}
            style={[styles.saveBtn, { backgroundColor: theme.brand }]}>
            <Text style={styles.saveText}>{editingGoal ? 'Update Goal' : 'Save Goal'}</Text>
          </Pressable>
        </View>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  form: { gap: 10 },
  stepperCard: { borderRadius: 18, padding: 14, gap: 10, marginBottom: 4 },
  stepperHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  stepperText: { fontSize: 12.5, fontWeight: '700' },
  track: { height: 7, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  twoCol: { flexDirection: 'row', gap: 10 },
  stepBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  stepBtnText: { fontSize: 12.5, fontWeight: '700' },
  label: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  colorRow: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  colorDot: { width: 30, height: 30, borderRadius: 15 },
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
