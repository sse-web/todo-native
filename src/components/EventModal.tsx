import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { formatTime12h, NativeDateTimePicker, parseTimeToDate } from './NativeDateTimePicker';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import { formatReadableISODate, fromISODate, toISODate } from '../utils/helpers';
import type { AccentColor, CalendarEvent } from '../types';

interface EventModalProps {
  visible: boolean;
  defaultDate: string;
  editingEvent: CalendarEvent | null;
  onClose: () => void;
  onCreate: (event: Omit<CalendarEvent, 'id'>) => void;
  onUpdate: (id: string, updates: Partial<CalendarEvent>) => void;
  onDelete: (id: string) => void;
}

const COLOR_OPTIONS: AccentColor[] = ['indigo', 'emerald', 'amber', 'rose'];

export const EventModal: React.FC<EventModalProps> = ({
  visible,
  defaultDate,
  editingEvent,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}) => {
  const { theme } = useTheme();
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('05:30 PM');
  const [meta, setMeta] = useState('45 mins');
  const [dateISO, setDateISO] = useState(defaultDate);
  const [color, setColor] = useState<AccentColor>('indigo');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setTime(editingEvent.time);
      setMeta(editingEvent.meta);
      setDateISO(editingEvent.date || defaultDate);
      setColor(editingEvent.color);
    } else {
      setTitle('');
      setTime('05:30 PM');
      setMeta('45 mins');
      setDateISO(defaultDate);
      setColor('indigo');
    }
  }, [editingEvent, defaultDate, visible]);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const day = fromISODate(dateISO).getDate();
    const payload = {
      title: trimmed,
      time: time.trim() || '05:00 PM',
      meta: meta.trim() || '1 hour',
      date: dateISO,
      day,
      color,
    };
    if (editingEvent) {
      onUpdate(editingEvent.id, payload);
    } else {
      onCreate(payload);
    }
    onClose();
  };

  return (
    <>
      <BottomSheetModal
        visible={visible}
        title={editingEvent ? 'Edit Event' : 'Add Event'}
        onClose={onClose}>
        <View style={styles.form}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Event Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Team Sync"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
            ]}
          />

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Date</Text>
              <Pressable
                onPress={() => setDatePickerOpen(true)}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  },
                ]}>
                <AppIcon name="calendar-outline" size={16} color={theme.brand} />
                <Text
                  numberOfLines={1}
                  style={{ color: theme.textPrimary, fontSize: 13, fontWeight: '600' }}>
                  {formatReadableISODate(dateISO)}
                </Text>
              </Pressable>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: theme.textSecondary }]}>Time</Text>
              <Pressable
                onPress={() => setTimePickerOpen(true)}
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.inputBg,
                    borderColor: theme.border,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  },
                ]}>
                <AppIcon name="time-outline" size={16} color={theme.brand} />
                <Text style={{ color: theme.textPrimary, fontSize: 13.5, fontWeight: '600' }}>
                  {time}
                </Text>
              </Pressable>
            </View>
          </View>

          <Text style={[styles.label, { color: theme.textSecondary }]}>Duration &amp; Place</Text>
          <TextInput
            value={meta}
            onChangeText={setMeta}
            placeholder="e.g., 45 mins • Office"
            placeholderTextColor={theme.textMuted}
            style={[
              styles.input,
              { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
            ]}
          />

          <Text style={[styles.label, { color: theme.textSecondary }]}>Accent Color</Text>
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
            {editingEvent && (
              <Pressable
                onPress={() => {
                  onDelete(editingEvent.id);
                  onClose();
                }}
                style={[styles.deleteBtn, { backgroundColor: 'rgba(239,68,68,0.14)' }]}>
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            )}
            <Pressable
              onPress={handleSubmit}
              style={[styles.saveBtn, { backgroundColor: theme.brand }]}>
              <Text style={styles.saveText}>{editingEvent ? 'Update Event' : 'Add to Calendar'}</Text>
            </Pressable>
          </View>
        </View>
      </BottomSheetModal>

      <NativeDateTimePicker
        visible={datePickerOpen}
        mode="date"
        title="Select Event Date"
        value={fromISODate(dateISO)}
        onClose={() => setDatePickerOpen(false)}
        onConfirm={d => setDateISO(toISODate(d))}
      />
      <NativeDateTimePicker
        visible={timePickerOpen}
        mode="time"
        title="Select Event Time"
        value={parseTimeToDate(time)}
        onClose={() => setTimePickerOpen(false)}
        onConfirm={d => setTime(formatTime12h(d))}
      />
    </>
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
  twoCol: { flexDirection: 'row', gap: 10 },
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
