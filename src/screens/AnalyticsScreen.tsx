import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, Stop, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressRing } from '../components/ProgressRing';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { addDays, toISODate } from '../utils/helpers';
import type { AnalyticsRange, AnalyticsTab } from '../types';

interface AnalyticsScreenProps {
  onBack: () => void;
}

const TABS: AnalyticsTab[] = ['Overview', 'Productivity', 'Goals'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const PALETTE = ['#5B5CE6', '#60A5FA', '#34D399', '#FBBF24', '#F472B6', '#A78BFA', '#FB923C'];

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack }) => {
  const { theme } = useTheme();
  const { tasks, goals } = useAppData();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<AnalyticsTab>('Overview');
  const [range, setRange] = useState<AnalyticsRange>('This Week');

  const { score, subtitle, headline, series, labels, categoryBreakdown } = useMemo(() => {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const taskPct = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const totalGoalUnits = goals.reduce((acc, g) => acc + Math.max(1, g.total), 0);
    const doneGoalUnits = goals.reduce((acc, g) => acc + g.done, 0);
    const goalPct = totalGoalUnits === 0 ? 0 : Math.round((doneGoalUnits / totalGoalUnits) * 100);

    let computedScore = taskPct;
    let sub = `${completedTasks} of ${totalTasks} tasks completed`;
    let head = totalTasks === 0 ? 'Add tasks to track progress' : 'Keep up the momentum!';

    if (tab === 'Goals') {
      computedScore = goalPct;
      sub = `${goals.length} active goal${goals.length === 1 ? '' : 's'}`;
      head = goals.length === 0 ? 'Create a goal to start tracking' : `${doneGoalUnits}/${totalGoalUnits} milestones done`;
    } else if (tab === 'Productivity') {
      computedScore =
        totalTasks + totalGoalUnits === 0
          ? 0
          : Math.round(((completedTasks + doneGoalUnits) / (totalTasks + totalGoalUnits)) * 100);
      sub = 'tasks and goal milestones completed';
    }

    // Tasks completed per day of this week, or per week of this month
    const now = new Date();
    const monday = addDays(now, -((now.getDay() + 6) % 7));
    const labels = range === 'This Week' ? DAYS : ['1-7', '8-14', '15-21', '22-28', '29+'];
    const keys = DAYS.map((_, i) => toISODate(addDays(monday, i)));
    const trend = labels.map(() => 0);
    for (const t of tasks) {
      if (!t.completed || !t.completedAt) continue;
      const done = new Date(t.completedAt);
      const idx =
        range === 'This Week'
          ? keys.indexOf(toISODate(done))
          : done.getMonth() === now.getMonth() && done.getFullYear() === now.getFullYear()
            ? Math.floor((done.getDate() - 1) / 7)
            : -1;
      if (idx >= 0) trend[idx] += 1;
    }

    // Real category breakdown from user's tasks
    const counts = new Map<string, number>();
    for (const t of tasks) {
      counts.set(t.category, (counts.get(t.category) || 0) + 1);
    }
    const breakdown = Array.from(counts.entries()).map(([name, count], i) => ({
      name,
      pct: Math.round((count / Math.max(1, totalTasks)) * 100),
      color: PALETTE[i % PALETTE.length],
    }));

    return {
      score: computedScore,
      subtitle: sub,
      headline: head,
      series: trend,
      labels,
      categoryBreakdown: breakdown,
    };
  }, [tasks, goals, tab, range]);

  const W = 290;
  const H = 120;
  const padX = 14;
  const padY = 14;
  const stepX = (W - padX * 2) / (series.length - 1);
  const pts = series.map((v, i) => ({
    x: padX + i * stepX,
    y: H - padY - (v / Math.max(1, ...series)) * (H - padY * 2),
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;

  const dSize = 104;
  const dR = 38;
  const dCirc = 2 * Math.PI * dR;
  let runningOffset = 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
      showsVerticalScrollIndicator={false}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Pressable onPress={onBack} style={styles.backBtn}>
            <AppIcon name="arrow-back" size={22} color={theme.textPrimary} />
          </Pressable>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Analytics</Text>
        </View>
        <Pressable
          onPress={() => setRange(r => (r === 'This Week' ? 'This Month' : 'This Week'))}
          style={[styles.rangePill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <AppIcon name="calendar-outline" size={14} color={theme.textMuted} />
          <Text style={[styles.rangeText, { color: theme.textPrimary }]}>{range}</Text>
          <AppIcon name="chevron-down" size={14} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Segmented Tabs */}
      <View style={styles.tabs}>
        {TABS.map(t => {
          const active = t === tab;
          return (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: active ? theme.brand : theme.surface,
                  borderColor: active ? theme.brand : theme.border,
                },
              ]}>
              <Text style={[styles.tabText, { color: active ? '#FFFFFF' : theme.textSecondary }]}>
                {t}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Productivity Score */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Productivity Score</Text>
        <View style={styles.scoreRow}>
          <ProgressRing percentage={score} size={96} strokeWidth={9} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={[styles.delta, { color: theme.brand }]}>{score}%</Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>{subtitle}</Text>
            <Text style={[styles.copy, { color: theme.textSecondary }]}>{headline}</Text>
          </View>
        </View>
      </View>

      {/* Task Completion Chart */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Tasks Completed</Text>
          <Text style={[styles.smallMeta, { color: theme.textMuted }]}>{range}</Text>
        </View>
        <Svg width="100%" height={H + 22} viewBox={`0 0 ${W} ${H + 22}`}>
          <Defs>
            <SvgGrad id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={theme.brand} stopOpacity="0.32" />
              <Stop offset="1" stopColor={theme.brand} stopOpacity="0.01" />
            </SvgGrad>
          </Defs>
          <Path d={areaPath} fill="url(#areaGrad)" />
          <Path d={linePath} fill="none" stroke={theme.brand} strokeWidth={2.5} />
          {pts.map((p, idx) => (
            <React.Fragment key={labels[idx]}>
              <Circle cx={p.x} cy={p.y} r={4} fill={theme.surface} stroke={theme.brand} strokeWidth={2} />
              <SvgText x={p.x} y={H + 10} fontSize="10" fill={theme.textMuted} textAnchor="middle">
                {labels[idx]}
              </SvgText>
            </React.Fragment>
          ))}
        </Svg>
      </View>

      {/* Category Breakdown Donut */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <Text style={[styles.cardTitle, { color: theme.textPrimary, marginBottom: 14 }]}>
          Category Breakdown
        </Text>
        {categoryBreakdown.length === 0 ? (
          <Text style={[styles.sub, { color: theme.textMuted }]}>
            No tasks yet — add tasks to see your category breakdown.
          </Text>
        ) : (
          <View style={styles.donutRow}>
            <Svg width={dSize} height={dSize}>
              {categoryBreakdown.map(c => {
                const strokeLen = (c.pct / 100) * dCirc;
                const offset = -runningOffset;
                runningOffset += strokeLen;
                return (
                  <Circle
                    key={c.name}
                    cx={dSize / 2}
                    cy={dSize / 2}
                    r={dR}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={14}
                    strokeDasharray={`${strokeLen} ${dCirc}`}
                    strokeDashoffset={offset}
                    transform={`rotate(-90 ${dSize / 2} ${dSize / 2})`}
                  />
                );
              })}
            </Svg>
            <View style={styles.legend}>
              {categoryBreakdown.map(c => (
                <View key={c.name} style={styles.legendRow}>
                  <View style={styles.legendLeft}>
                    <View style={[styles.legendDot, { backgroundColor: c.color }]} />
                    <Text style={[styles.legendName, { color: theme.textSecondary }]}>{c.name}</Text>
                  </View>
                  <Text style={[styles.legendPct, { color: theme.textPrimary }]}>{c.pct}%</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 28, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: { padding: 4 },
  title: { fontSize: 20, fontWeight: '700' },
  rangePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  rangeText: { fontSize: 12, fontWeight: '600' },
  tabs: { flexDirection: 'row', gap: 8 },
  tabBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
  },
  tabText: { fontSize: 12.5, fontWeight: '600' },
  card: { borderRadius: 24, padding: 16, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: '700' },
  smallMeta: { fontSize: 11.5, fontWeight: '500' },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: 12 },
  delta: { fontSize: 20, fontWeight: '800' },
  sub: { fontSize: 12 },
  copy: { fontSize: 12.5, fontWeight: '500', marginTop: 2 },
  donutRow: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  legend: { flex: 1, gap: 8 },
  legendRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  legendLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendName: { fontSize: 12.5, fontWeight: '500' },
  legendPct: { fontSize: 12.5, fontWeight: '700' },
});
