import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import {
  addDays,
  formatReadableISODate,
  formatWeekHeader,
  fromISODate,
  getShortDayName,
  getWeekDates,
  toISODate,
} from '../utils/helpers';
import { parseTimeToDate } from '../components/NativeDateTimePicker';
import type { CalendarEvent } from '../types';

interface CalendarScreenProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  onAddEvent: () => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  selectedDate,
  onSelectDate,
  onAddEvent,
  onEditEvent,
}) => {
  const { isDark, theme } = useTheme();
  const { events, settings } = useAppData();
  const insets = useSafeAreaInsets();

  const todayISO = useMemo(() => toISODate(new Date()), []);
  const [weekAnchor, setWeekAnchor] = useState<Date>(() => fromISODate(selectedDate));

  const weekDates = useMemo(
    () => getWeekDates(weekAnchor, settings.startWeekMonday),
    [weekAnchor, settings.startWeekMonday],
  );

  const headerLabel = useMemo(() => formatWeekHeader(weekDates), [weekDates]);
  const isCurrentWeek = weekDates.some(d => toISODate(d) === todayISO);

  const shiftWeek = (deltaDays: number) => {
    const nextAnchor = addDays(weekAnchor, deltaDays);
    setWeekAnchor(nextAnchor);
    onSelectDate(toISODate(nextAnchor));
  };

  const jumpToToday = () => {
    const now = new Date();
    setWeekAnchor(now);
    onSelectDate(toISODate(now));
  };

  const matchesDate = (ev: CalendarEvent, iso: string) => {
    if (ev.date) return ev.date === iso;
    const d = fromISODate(iso);
    return ev.day === d.getDate();
  };

  const dayEvents = events
    .filter(e => matchesDate(e, selectedDate))
    .sort((a, b) => parseTimeToDate(a.time).getTime() - parseTimeToDate(b.time).getTime());

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Calendar</Text>
        {!isCurrentWeek && (
          <Pressable
            onPress={jumpToToday}
            style={[styles.todayPill, { backgroundColor: theme.brandSoft }]}>
            <Text style={[styles.todayPillText, { color: theme.brand }]}>Today</Text>
          </Pressable>
        )}
      </View>

      {/* Week Switcher (moves 1 week at a time; shows "Dec 2026 - Jan 2027" across months) */}
      <View style={styles.monthRow}>
        <Pressable
          onPress={() => shiftWeek(-7)}
          hitSlop={10}
          style={[styles.arrowBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AppIcon name="chevron-back" size={18} color={theme.textSecondary} />
        </Pressable>
        <Text style={[styles.monthText, { color: theme.textPrimary }]}>{headerLabel}</Text>
        <Pressable
          onPress={() => shiftWeek(7)}
          hitSlop={10}
          style={[styles.arrowBtn, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AppIcon name="chevron-forward" size={18} color={theme.textSecondary} />
        </Pressable>
      </View>

      {/* 7-Day Real Week Strip */}
      <View style={styles.weekRow}>
        {weekDates.map(d => {
          const iso = toISODate(d);
          const active = iso === selectedDate;
          const isToday = iso === todayISO;
          const hasEvents = events.some(e => matchesDate(e, iso));
          return (
            <Pressable
              key={iso}
              onPress={() => onSelectDate(iso)}
              style={[
                styles.dayPill,
                {
                  backgroundColor: active
                    ? theme.brand
                    : isToday
                      ? theme.brandSoft
                      : 'transparent',
                },
              ]}>
              <Text
                style={[
                  styles.dow,
                  { color: active ? 'rgba(255,255,255,0.85)' : theme.textMuted },
                ]}>
                {getShortDayName(d)}
              </Text>
              <Text
                style={[
                  styles.dayNum,
                  { color: active ? '#FFFFFF' : isToday ? theme.brand : theme.textPrimary },
                ]}>
                {d.getDate()}
              </Text>
              <View
                style={[
                  styles.eventDot,
                  {
                    backgroundColor: active ? '#FFFFFF' : theme.brand,
                    opacity: hasEvents ? 1 : 0,
                  },
                ]}
              />
            </Pressable>
          );
        })}
      </View>

      {/* Timeline Events */}
      <View style={{ gap: 14, flex: 1 }}>
        {dayEvents.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              No events on {formatReadableISODate(selectedDate)}
            </Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Tap "+ Add Event" below to schedule something.
            </Text>
          </View>
        ) : (
          dayEvents.map(ev => {
            const acc = ACCENT_MAP[ev.color];
            return (
              <View key={ev.id} style={styles.timelineRow}>
                <Text style={[styles.timeText, { color: theme.textMuted }]}>{ev.time}</Text>
                <Pressable
                  onPress={() => onEditEvent(ev)}
                  style={[
                    styles.eventCard,
                    { backgroundColor: isDark ? acc.darkBg : acc.lightBg },
                  ]}>
                  <View style={[styles.accentBar, { backgroundColor: acc.solid }]} />
                  <View style={{ flex: 1, paddingLeft: 8 }}>
                    <Text style={[styles.eventTitle, { color: theme.textPrimary }]}>{ev.title}</Text>
                    <Text style={[styles.eventMeta, { color: theme.textSecondary }]}>{ev.meta}</Text>
                  </View>
                  <AppIcon name="pencil-outline" size={15} color={theme.textMuted} />
                </Pressable>
              </View>
            );
          })
        )}
      </View>

      <Pressable onPress={onAddEvent} style={[styles.addBtn, { backgroundColor: theme.brand }]}>
        <AppIcon name="add" size={20} color="#FFFFFF" />
        <Text style={styles.addBtnText}>Add Event</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 18, flexGrow: 1 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  todayPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  todayPillText: { fontSize: 12, fontWeight: '700' },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  arrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: { fontSize: 15, fontWeight: '700' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  dayPill: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 16, gap: 4 },
  dow: { fontSize: 11, fontWeight: '500' },
  dayNum: { fontSize: 14.5, fontWeight: '700' },
  eventDot: { width: 4, height: 4, borderRadius: 2 },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  timeText: { width: 62, fontSize: 11.5, fontWeight: '600', paddingTop: 12 },
  eventCard: {
    flex: 1,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  accentBar: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 6 },
  eventTitle: { fontSize: 14, fontWeight: '700' },
  eventMeta: { fontSize: 11.5, marginTop: 2 },
  emptyCard: { borderRadius: 22, padding: 28, alignItems: 'center', borderWidth: 1 },
  emptyTitle: { fontSize: 14.5, fontWeight: '700' },
  emptySub: { fontSize: 12, marginTop: 4 },
  addBtn: {
    marginTop: 12,
    borderRadius: 999,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '700' },
});
