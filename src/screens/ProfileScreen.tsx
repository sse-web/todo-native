import React from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '../components/AppIcon';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { APP_VERSION } from '../services/updater';
import { calculateStreak, calculateTaskStats } from '../utils/helpers';
import type { ScreenName } from '../types';

interface ProfileScreenProps {
  onNavigate: (screen: ScreenName) => void;
  onOpenSettings: () => void;
  onOpenNotifications: () => void;
  onOpenUpdates: () => void;
  onLogout: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  onNavigate,
  onOpenSettings,
  onOpenNotifications,
  onOpenUpdates,
  onLogout,
}) => {
  const { isDark, theme, toggleTheme } = useTheme();
  const { user, isSyncingProfile, refreshProfile } = useAuth();
  const { tasks, goals, notifications, showToast } = useAppData();
  const insets = useSafeAreaInsets();

  const stats = calculateTaskStats(tasks);
  const unreadCount = notifications.filter(n => n.unread).length;

  const handleSyncProfile = async () => {
    const ok = await refreshProfile();
    showToast(ok ? 'Synced from SSE Accounts' : 'Could not reach SSE Accounts');
  };

  const avatarSource = user?.avatarUrl
    ? { uri: user.avatarUrl }
    : require('../../assets/avatar-default.png');

  const menuRows: {
    key: string;
    label: string;
    icon: string;
    rightText?: string;
    badge?: number;
    onPress: () => void;
  }[] = [
    { key: 'goals', label: 'My Goals', icon: 'checkmark-circle-outline', onPress: () => onNavigate('goals') },
    { key: 'notif', label: 'Notifications', icon: 'notifications-outline', badge: unreadCount, onPress: onOpenNotifications },
    { key: 'theme', label: 'Appearance', icon: isDark ? 'sunny-outline' : 'moon-outline', rightText: isDark ? 'Dark' : 'Light', onPress: toggleTheme },
    {
      key: 'help',
      label: 'Help & Support',
      icon: 'help-circle-outline',
      onPress: () => showToast('Support: support@sse.world'),
    },
    { key: 'updates', label: 'App Updates', icon: 'cloud-download-outline', rightText: `v${APP_VERSION}`, onPress: onOpenUpdates },
    { key: 'settings', label: 'Settings', icon: 'settings-outline', onPress: onOpenSettings },
  ];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ paddingBottom: 28 }}
      showsVerticalScrollIndicator={false}>
      {/* Dark Navy Header */}
      <View
        style={[
          styles.hero,
          { backgroundColor: isDark ? theme.navyDeep : theme.navy, paddingTop: insets.top + 14 },
        ]}>
        <View style={styles.heroTop}>
          <View style={styles.avatarWrap}>
            <Image source={avatarSource} style={styles.avatar} />
            <View style={[styles.verifiedBadge, { backgroundColor: theme.brand }]}>
              <AppIcon name="shield-checkmark" size={13} color="#FFFFFF" />
            </View>
          </View>
          <Pressable onPress={onOpenSettings} style={styles.settingsCircle}>
            <AppIcon name="settings-outline" size={20} color="#FFFFFF" />
          </Pressable>
        </View>

        <View style={styles.nameRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{user?.fullName || 'SSE User'}</Text>
            {!!user?.email && <Text style={styles.email}>{user.email}</Text>}
            <Text style={styles.managedNote}>Profile managed by SSE Accounts</Text>
          </View>
          <Pressable
            onPress={handleSyncProfile}
            disabled={isSyncingProfile}
            style={styles.syncPill}>
            {isSyncingProfile ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.syncPillText}>Sync SSE</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.statsBar}>
          <View style={styles.statCol}>
            <Text style={styles.statNum}>{stats.total}</Text>
            <Text style={styles.statLabel}>Tasks</Text>
          </View>
          <View style={[styles.statCol, styles.statDivider]}>
            <Text style={styles.statNum}>{goals.length}</Text>
            <Text style={styles.statLabel}>Goals</Text>
          </View>
          <View style={styles.statCol}>
            <Text style={styles.statNum}>{calculateStreak(tasks)}</Text>
            <Text style={styles.statLabel}>Days Streak</Text>
          </View>
        </View>
      </View>

      {/* Menu List */}
      <View style={styles.body}>
        <View style={[styles.menuCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          {menuRows.map((row, idx) => (
            <Pressable
              key={row.key}
              onPress={row.onPress}
              style={[
                styles.menuRow,
                idx > 0 && { borderTopWidth: 1, borderTopColor: theme.border },
              ]}>
              <View style={styles.menuLeft}>
                <AppIcon
                  name={row.icon}
                  size={20}
                  color={row.key === 'theme' && isDark ? '#FBBF24' : theme.textSecondary}
                />
                <Text style={[styles.menuLabel, { color: theme.textPrimary }]}>{row.label}</Text>
              </View>
              <View style={styles.menuRight}>
                {row.badge !== undefined && row.badge > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{row.badge}</Text>
                  </View>
                )}
                {row.rightText && (
                  <Text style={[styles.rightText, { color: theme.textMuted }]}>{row.rightText}</Text>
                )}
                <AppIcon name="chevron-forward" size={18} color={theme.textMuted} />
              </View>
            </Pressable>
          ))}
        </View>

        <Pressable
          onPress={onLogout}
          style={[styles.logoutBtn, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
          <AppIcon name="log-out-outline" size={18} color={theme.textPrimary} />
          <Text style={[styles.logoutText, { color: theme.textPrimary }]}>Log Out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  hero: {
    paddingHorizontal: 22,
    paddingBottom: 24,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  avatarWrap: { position: 'relative' },
  avatar: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: 'rgba(255,255,255,0.85)' },
  verifiedBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#161F3B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  name: { color: '#FFFFFF', fontSize: 21, fontWeight: '800' },
  email: { color: '#CBD5E1', fontSize: 12.5, marginTop: 2 },
  managedNote: { color: '#94A3B8', fontSize: 11, marginTop: 4 },
  syncPill: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    minWidth: 78,
    alignItems: 'center',
  },
  syncPillText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  statsBar: {
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 18,
    flexDirection: 'row',
    paddingVertical: 14,
  },
  statCol: { flex: 1, alignItems: 'center' },
  statDivider: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: 'rgba(255,255,255,0.15)' },
  statNum: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  statLabel: { color: '#CBD5E1', fontSize: 11, marginTop: 2 },
  body: { paddingHorizontal: 20, marginTop: 20, gap: 16 },
  menuCard: { borderRadius: 24, borderWidth: 1, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 15 },
  menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  menuLabel: { fontSize: 14, fontWeight: '600' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#F97316', alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '700' },
  rightText: { fontSize: 12.5, fontWeight: '500' },
  logoutBtn: {
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logoutText: { fontSize: 14, fontWeight: '700' },
});
