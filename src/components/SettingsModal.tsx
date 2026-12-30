import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { formatTime12h, NativeDateTimePicker, parseTimeToDate } from './NativeDateTimePicker';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import type { AppSettings } from '../types';

interface SettingsModalProps {
  visible: boolean;
  settings: AppSettings;
  onClose: () => void;
  onSave: (updates: Partial<AppSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  settings,
  onClose,
  onSave,
}) => {
  const { theme } = useTheme();
  const [push, setPush] = useState(settings.pushNotifications);
  const [monday, setMonday] = useState(settings.startWeekMonday);
  const [backup, setBackup] = useState(settings.autoBackup);
  const [reminder, setReminder] = useState(settings.dailyReminder);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  useEffect(() => {
    setPush(settings.pushNotifications);
    setMonday(settings.startWeekMonday);
    setBackup(settings.autoBackup);
    setReminder(settings.dailyReminder);
  }, [settings, visible]);

  return (
    <>
    <BottomSheetModal visible={visible} title="App Settings" onClose={onClose}>
      <View style={styles.list}>
        <View style={[styles.row, { backgroundColor: theme.inputBg }]}>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Push Notifications</Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>Task &amp; event reminders</Text>
          </View>
          <Switch value={push} onValueChange={setPush} trackColor={{ false: theme.border, true: theme.brand }} thumbColor="#FFF" />
        </View>
        <View style={[styles.row, { backgroundColor: theme.inputBg }]}>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Start Week on Monday</Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>Calendar layout preference</Text>
          </View>
          <Switch value={monday} onValueChange={setMonday} trackColor={{ false: theme.border, true: theme.brand }} thumbColor="#FFF" />
        </View>
        <View style={[styles.row, { backgroundColor: theme.inputBg }]}>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Auto Cloud Backup</Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>Sync notes &amp; goals to SSE</Text>
          </View>
          <Switch value={backup} onValueChange={setBackup} trackColor={{ false: theme.border, true: theme.brand }} thumbColor="#FFF" />
        </View>
        <View style={[styles.row, { backgroundColor: theme.inputBg }]}>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Daily Reminder</Text>
          <Pressable
            onPress={() => setTimePickerOpen(true)}
            style={[
              styles.timeInput,
              { backgroundColor: theme.surface, borderColor: theme.border, flexDirection: 'row', alignItems: 'center', gap: 6 },
            ]}>
            <AppIcon name="time-outline" size={14} color={theme.brand} />
            <Text style={{ color: theme.textPrimary, fontSize: 12.5, fontWeight: '700' }}>{reminder}</Text>
          </Pressable>
        </View>
        <Pressable
          onPress={() => {
            onSave({ pushNotifications: push, startWeekMonday: monday, autoBackup: backup, dailyReminder: reminder });
            onClose();
          }}
          style={[styles.saveBtn, { backgroundColor: theme.brand }]}>
          <Text style={styles.saveText}>Update Settings</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
    <NativeDateTimePicker visible={timePickerOpen} mode="time" title="Daily Reminder Time" value={parseTimeToDate(reminder)} onClose={() => setTimePickerOpen(false)} onConfirm={d => setReminder(formatTime12h(d))} />
    </>
  );
};

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 16,
  },
  title: { fontSize: 13.5, fontWeight: '600' },
  sub: { fontSize: 11, marginTop: 2 },
  timeInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
    fontWeight: '600',
    minWidth: 92,
    textAlign: 'right',
  },
  saveBtn: {
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
