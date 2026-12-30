import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Path, Stop, Text as SvgText } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProgressRing } from '../components/ProgressRing';
import { useTheme } from '../context/ThemeContext';
import { ANALYTICS_DATA, CATEGORY_BREAKDOWN } from '../data/seedData';
import type { AnalyticsRange, AnalyticsTab } from '../types';

interface AnalyticsScreenProps {
  onBack: () => void;
}

const TABS: AnalyticsTab[] = ['Overview', 'Productivity', 'Goals'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({ onBack }) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<AnalyticsTab>('Overview');
  const [range, setRange] = useState<AnalyticsRange>('This Week');

  const current = ANALYTICS_DATA[range][tab];

  // Build SVG line chart coordinates
  const W = 290;
  const H = 120;
  const padX = 14;
  const padY = 14;
  const stepX = (W - padX * 2) / (current.series.length - 1);
  const pts = current.series.map((v, i) => ({
    x: padX + i * stepX,
    y: H - padY - (v / 100) * (H - padY * 2),
  }));
  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${H - padY} L ${pts[0].x} ${H - padY} Z`;

  // Build Donut SVG segments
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
            <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
          </Pressable>
          <Text style={[styles.title, { color: theme.textPrimary }]}>Analytics</Text>
        </View>
        <Pressable
          onPress={() => setRange(r => (r === 'This Week' ? 'This Month' : 'This Week'))}
          style={[styles.rangePill, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Ionicons name="calendar-outline" size={14} color={theme.textMuted} />
          <Text style={[styles.rangeText, { color: theme.textPrimary }]}>{range}</Text>
          <Ionicons name="chevron-down" size={14} color={theme.textMuted} />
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
          <ProgressRing percentage={current.score} size={96} strokeWidth={9} />
          <View style={{ gap: 4 }}>
            <Text style={[styles.delta, { color: theme.success }]}>↑ {current.delta}</Text>
            <Text style={[styles.sub, { color: theme.textMuted }]}>{current.sub}</Text>
            <Text style={[styles.copy, { color: theme.textSecondary }]}>You're on the right track!</Text>
          </View>
        </View>
      </View>

      {/* Task Completion Chart */}
      <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={styles.cardHeader}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Task Completion</Text>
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
            <React.Fragment key={DAYS[idx]}>
              <Circle cx={p.x} cy={p.y} r={4} fill={theme.surface} stroke={theme.brand} strokeWidth={2} />
              <SvgText x={p.x} y={H + 10} fontSize="10" fill={theme.textMuted} textAnchor="middle">
                {DAYS[idx]}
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
        <View style={styles.donutRow}>
          <Svg width={dSize} height={dSize}>
            {CATEGORY_BREAKDOWN.map(c => {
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
            {CATEGORY_BREAKDOWN.map(c => (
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
  delta: { fontSize: 16, fontWeight: '800' },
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
