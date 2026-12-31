import React, { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';

interface NativeDateTimePickerProps {
  visible: boolean;
  mode: 'date' | 'time';
  value: Date;
  title?: string;
  onConfirm: (date: Date) => void;
  onClose: () => void;
}

export function parseTimeToDate(timeLabel?: string, baseDate = new Date()): Date {
  const d = new Date(baseDate);
  if (!timeLabel) return d;
  const m = timeLabel.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return d;
  let hours = parseInt(m[1], 10);
  const minutes = parseInt(m[2], 10);
  const period = m[3].toUpperCase();
  if (period === 'PM' && hours < 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  d.setHours(hours, minutes, 0, 0);
  return d;
}

export function formatTime12h(date: Date): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const period = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hh = hours < 10 ? `0${hours}` : `${hours}`;
  const mm = minutes < 10 ? `0${minutes}` : `${minutes}`;
  return `${hh}:${mm} ${period}`;
}

export function formatDateShort(date: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diff = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Native OS Date or Time picker powered by @react-native-community/datetimepicker.
 * Strictly shows ONLY date selection when mode="date" and ONLY time selection when mode="time".
 */
export const NativeDateTimePicker: React.FC<NativeDateTimePickerProps> = ({
  visible,
  mode,
  value,
  title,
  onConfirm,
  onClose,
}) => {
  const { isDark, theme } = useTheme();
  const [draft, setDraft] = useState<Date>(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  // Android: open the system dialog imperatively, exactly once per request.
  // Rendering <DateTimePicker> can reopen the dialog when the parent re-renders.
  useEffect(() => {
    if (!visible || Platform.OS !== 'android') return;
    DateTimePickerAndroid.open({
      value,
      mode,
      is24Hour: false,
      onChange: (event: DateTimePickerEvent, selected?: Date) => {
        onClose();
        if (event.type === 'set' && selected) onConfirm(selected);
      },
    });
    // Only 'visible' may trigger this; other props change identity on every render.
  }, [visible]);

  if (!visible || Platform.OS === 'android') return null;

  return (
    <BottomSheetModal
      visible={visible}
      title={title ?? (mode === 'time' ? 'Select Time' : 'Select Date')}
      onClose={onClose}>
      <View style={styles.iosWrap}>
        <DateTimePicker
          value={draft}
          mode={mode}
          display="spinner"
          themeVariant={isDark ? 'dark' : 'light'}
          onChange={(_e, selected) => {
            if (selected) setDraft(selected);
          }}
        />
        <Pressable
          onPress={() => {
            onConfirm(draft);
            onClose();
          }}
          style={[styles.doneBtn, { backgroundColor: theme.brand }]}>
          <Text style={styles.doneText}>
            Done ({mode === 'time' ? formatTime12h(draft) : formatDateShort(draft)})
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  iosWrap: { gap: 12 },
  doneBtn: { paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  doneText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '700' },
});
