import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { CALENDAR_DAYS } from '../data/seedData';
import { ACCENT_MAP } from '../theme/colors';
import type { CalendarEvent } from '../types';

interface CalendarScreenProps {
  selectedDay: number;
  onSelectDay: (day: number) => void;
  onAddEvent: () => void;
  onEditEvent: (event: CalendarEvent) => void;
}

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  selectedDay,
  onSelectDay,
  onAddEvent,
  onEditEvent,
}) => {
  const { isDark, theme } = useTheme();
  const { events } = useAppData();
  const insets = useSafeAreaInsets();
  const [monthLabel, setMonthLabel] = useState('April 2025');

  const dayEvents = events.filter(e => e.day === selectedDay);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
      showsVerticalScrollIndicator={false}>
      <Text style={[styles.title, { color: theme.textPrimary }]}>Calendar</Text>

      {/* Month Switcher */}
      <View style={styles.monthRow}>
        <Pressable onPress={() => setMonthLabel(m => (m === 'April 2025' ? 'March 2025' : 'April 2025'))}>
          <Ionicons name="chevron-back" size={20} color={theme.textSecondary} />
        </Pressable>
        <Text style={[styles.monthText, { color: theme.textPrimary }]}>{monthLabel}</Text>
        <Pressable onPress={() => setMonthLabel(m => (m === 'April 2025' ? 'May 2025' : 'April 2025'))}>
          <Ionicons name="chevron-forward" size={20} color={theme.textSecondary} />
        </Pressable>
      </View>

      {/* 7-Day Strip */}
      <View style={styles.weekRow}>
        {CALENDAR_DAYS.map(d => {
          const active = d.num === selectedDay;
          const hasEvents = events.some(e => e.day === d.num);
          return (
            <Pressable
              key={d.num}
              onPress={() => onSelectDay(d.num)}
              style={[
                styles.dayPill,
                { backgroundColor: active ? theme.brand : 'transparent' },
              ]}>
              <Text style={[styles.dow, { color: active ? 'rgba(255,255,255,0.8)' : theme.textMuted }]}>
                {d.dow}
              </Text>
              <Text style={[styles.dayNum, { color: active ? '#FFFFFF' : theme.textPrimary }]}>
                {d.num}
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
              No events on April {selectedDay}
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
                  <Ionicons name="pencil-outline" size={15} color={theme.textMuted} />
                </Pressable>
              </View>
            );
          })
        )}
      </View>

      <Pressable onPress={onAddEvent} style={[styles.addBtn, { backgroundColor: theme.brand }]}>
        <Ionicons name="add" size={20} color="#FFFFFF" />
        <Text style={styles.addBtnText}>Add Event</Text>
      </Pressable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 18, flexGrow: 1 },
  title: { fontSize: 25, fontWeight: '800', letterSpacing: -0.4 },
  monthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 6 },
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
