import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';

type PickerMode = 'time' | 'date' | 'datetime';

interface DateTimePickerModalProps {
  visible: boolean;
  mode?: PickerMode;
  title?: string;
  initialTime?: string;
  initialDate?: Date;
  onClose: () => void;
  onConfirm: (result: { timeLabel: string; dateLabel: string; combinedLabel: string; date: Date }) => void;
}

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];
const TIME_PRESETS = ['09:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '05:30 PM', '08:00 PM'];
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

function parseTimeLabel(label?: string): { hour: number; minute: number; period: 'AM' | 'PM' } {
  if (!label) return { hour: 9, minute: 0, period: 'AM' };
  const m = label.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (!m) return { hour: 3, minute: 0, period: 'PM' };
  return {
    hour: Math.min(12, Math.max(1, parseInt(m[1], 10))),
    minute: Math.min(59, Math.max(0, parseInt(m[2], 10))),
    period: m[3].toUpperCase() === 'PM' ? 'PM' : 'AM',
  };
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatDateLabel(d: Date): string {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return `${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

export const DateTimePickerModal: React.FC<DateTimePickerModalProps> = ({
  visible,
  mode = 'datetime',
  title = 'Select Date & Time',
  initialTime,
  initialDate,
  onClose,
  onConfirm,
}) => {
  const { theme } = useTheme();
  const [activeTab, setActiveTab] = useState<'date' | 'time'>(mode === 'time' ? 'time' : 'date');
  const [hour, setHour] = useState(3);
  const [minute, setMinute] = useState(0);
  const [period, setPeriod] = useState<'AM' | 'PM'>('PM');
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate ?? new Date());
  const [viewYear, setViewYear] = useState((initialDate ?? new Date()).getFullYear());
  const [viewMonth, setViewMonth] = useState((initialDate ?? new Date()).getMonth());

  useEffect(() => {
    if (!visible) return;
    const parsed = parseTimeLabel(initialTime);
    setHour(parsed.hour);
    setMinute(parsed.minute - (parsed.minute % 5));
    setPeriod(parsed.period);
    const d = initialDate ?? new Date();
    setSelectedDate(d);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    setActiveTab(mode === 'time' ? 'time' : 'date');
  }, [visible, initialTime, initialDate, mode]);

  const timeLabel = `${pad2(hour)}:${pad2(minute)} ${period}`;
  const dateLabel = formatDateLabel(selectedDate);
  const combinedLabel =
    mode === 'time'
      ? timeLabel
      : mode === 'date'
      ? dateLabel
      : dateLabel === 'Today'
      ? timeLabel
      : `${dateLabel}, ${timeLabel}`;

  // Build calendar grid (Monday-first)
  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const leadingBlanks = (firstOfMonth.getDay() + 6) % 7;
  const cells: (number | null)[] = [
    ...Array(leadingBlanks).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const applyQuickDate = (offsetDays: number) => {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offsetDays);
    setSelectedDate(d);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleConfirm = () => {
    onConfirm({ timeLabel, dateLabel, combinedLabel, date: selectedDate });
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} title={title} onClose={onClose}>
      <View style={styles.wrap}>
        {/* Live Preview Banner */}
        <View style={[styles.preview, { backgroundColor: theme.brandSoft, borderColor: theme.border }]}>
          <AppIcon
            name={activeTab === 'date' ? 'calendar-outline' : 'time-outline'}
            size={18}
            color={theme.brand}
          />
          <Text style={[styles.previewText, { color: theme.brand }]}>{combinedLabel}</Text>
        </View>

        {/* Tabs for datetime mode */}
        {mode === 'datetime' && (
          <View style={[styles.tabBar, { backgroundColor: theme.inputBg }]}>
            {(['date', 'time'] as const).map(t => {
              const active = activeTab === t;
              return (
                <Pressable
                  key={t}
                  onPress={() => setActiveTab(t)}
                  style={[styles.tabBtn, active && { backgroundColor: theme.brand }]}>
                  <Text style={[styles.tabText, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                    {t === 'date' ? 'Date Picker' : 'Time Picker'}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {/* DATE PICKER */}
        {(mode === 'date' || (mode === 'datetime' && activeTab === 'date')) && (
          <View style={styles.section}>
            <View style={styles.quickRow}>
              {[
                { label: 'Today', days: 0 },
                { label: 'Tomorrow', days: 1 },
                { label: '+3 Days', days: 3 },
                { label: 'Next Week', days: 7 },
              ].map(q => (
                <Pressable
                  key={q.label}
                  onPress={() => applyQuickDate(q.days)}
                  style={[styles.quickChip, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                  <Text style={[styles.quickText, { color: theme.textSecondary }]}>{q.label}</Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.monthHeader}>
              <Pressable onPress={() => shiftMonth(-1)} style={styles.navBtn}>
                <AppIcon name="chevron-back" size={18} color={theme.textSecondary} />
              </Pressable>
              <Text style={[styles.monthTitle, { color: theme.textPrimary }]}>
                {MONTH_NAMES[viewMonth]} {viewYear}
              </Text>
              <Pressable onPress={() => shiftMonth(1)} style={styles.navBtn}>
                <AppIcon name="chevron-forward" size={18} color={theme.textSecondary} />
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS.map(w => (
                <Text key={w} style={[styles.weekLabel, { color: theme.textMuted }]}>
                  {w}
                </Text>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((dayNum, idx) => {
                if (dayNum === null) {
                  return <View key={`b_${idx}`} style={styles.dayCell} />;
                }
                const isSelected =
                  selectedDate.getFullYear() === viewYear &&
                  selectedDate.getMonth() === viewMonth &&
                  selectedDate.getDate() === dayNum;
                return (
                  <Pressable
                    key={`d_${dayNum}`}
                    onPress={() => setSelectedDate(new Date(viewYear, viewMonth, dayNum))}
                    style={[
                      styles.dayCell,
                      isSelected && { backgroundColor: theme.brand, borderRadius: 12 },
                    ]}>
                    <Text
                      style={[
                        styles.dayNum,
                        { color: isSelected ? '#FFFFFF' : theme.textPrimary },
                      ]}>
                      {dayNum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {/* TIME PICKER */}
        {(mode === 'time' || (mode === 'datetime' && activeTab === 'time')) && (
          <View style={styles.section}>
            <View style={styles.digitalDisplay}>
              <View style={[styles.digitBox, { backgroundColor: theme.inputBg, borderColor: theme.brand }]}>
                <Text style={[styles.digitText, { color: theme.textPrimary }]}>{pad2(hour)}</Text>
              </View>
              <Text style={[styles.colon, { color: theme.textPrimary }]}>:</Text>
              <View style={[styles.digitBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                <Text style={[styles.digitText, { color: theme.textPrimary }]}>{pad2(minute)}</Text>
              </View>
              <View style={styles.periodCol}>
                {(['AM', 'PM'] as const).map(p => {
                  const active = period === p;
                  return (
                    <Pressable
                      key={p}
                      onPress={() => setPeriod(p)}
                      style={[
                        styles.periodBtn,
                        { backgroundColor: active ? theme.brand : theme.inputBg },
                      ]}>
                      <Text style={[styles.periodText, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                        {p}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Text style={[styles.subLabel, { color: theme.textMuted }]}>Hour</Text>
            <View style={styles.pickerGrid}>
              {HOURS.map(h => {
                const active = hour === h;
                return (
                  <Pressable
                    key={h}
                    onPress={() => setHour(h)}
                    style={[
                      styles.numPill,
                      { backgroundColor: active ? theme.brand : theme.inputBg },
                    ]}>
                    <Text style={[styles.numText, { color: active ? '#FFFFFF' : theme.textPrimary }]}>
                      {pad2(h)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.subLabel, { color: theme.textMuted }]}>Minute</Text>
            <View style={styles.pickerGrid}>
              {MINUTES.map(m => {
                const active = minute === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setMinute(m)}
                    style={[
                      styles.numPill,
                      { backgroundColor: active ? theme.brand : theme.inputBg },
                    ]}>
                    <Text style={[styles.numText, { color: active ? '#FFFFFF' : theme.textPrimary }]}>
                      {pad2(m)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.subLabel, { color: theme.textMuted }]}>Quick Presets</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {TIME_PRESETS.map(p => (
                <Pressable
                  key={p}
                  onPress={() => {
                    const parsed = parseTimeLabel(p);
                    setHour(parsed.hour);
                    setMinute(parsed.minute);
                    setPeriod(parsed.period);
                  }}
                  style={[styles.presetChip, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
                  <Text style={[styles.quickText, { color: theme.textSecondary }]}>{p}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        <Pressable onPress={handleConfirm} style={[styles.confirmBtn, { backgroundColor: theme.brand }]}>
          <Text style={styles.confirmText}>Apply {combinedLabel}</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  previewText: { fontSize: 15, fontWeight: '800' },
  tabBar: { flexDirection: 'row', padding: 4, borderRadius: 14, gap: 4 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  tabText: { fontSize: 12.5, fontWeight: '700' },
  section: { gap: 10 },
  quickRow: { flexDirection: 'row', gap: 6 },
  quickChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  quickText: { fontSize: 11.5, fontWeight: '600' },
  monthHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  navBtn: { padding: 6 },
  monthTitle: { fontSize: 14.5, fontWeight: '700' },
  weekRow: { flexDirection: 'row' },
  weekLabel: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 36, alignItems: 'center', justifyContent: 'center' },
  dayNum: { fontSize: 13, fontWeight: '600' },
  digitalDisplay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  digitBox: {
    width: 68,
    height: 60,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: { fontSize: 28, fontWeight: '800' },
  colon: { fontSize: 28, fontWeight: '800' },
  periodCol: { gap: 6 },
  periodBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 10, alignItems: 'center' },
  periodText: { fontSize: 12, fontWeight: '800' },
  subLabel: { fontSize: 11.5, fontWeight: '700', marginTop: 2 },
  pickerGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  numPill: { width: '15.2%', paddingVertical: 8, borderRadius: 10, alignItems: 'center' },
  numText: { fontSize: 12.5, fontWeight: '700' },
  confirmBtn: { marginTop: 6, paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  confirmText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '700' },
});
