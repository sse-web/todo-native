import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import type { NotificationItem } from '../types';

interface NotificationsModalProps {
  visible: boolean;
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllRead: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  visible,
  notifications,
  onClose,
  onMarkAllRead,
}) => {
  const { isDark, theme } = useTheme();

  return (
    <BottomSheetModal visible={visible} title="Notifications" onClose={onClose}>
      <View style={styles.list}>
        {notifications.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: theme.inputBg }]}>
            <AppIcon name="notifications-outline" size={26} color={theme.textMuted} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No notifications yet</Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Reminders for your tasks, events, and goal milestones will appear here.
            </Text>
          </View>
        ) : (
          <>
            {notifications.map(n => (
              <View
                key={n.id}
                style={[
                  styles.card,
                  {
                    backgroundColor: n.unread
                      ? isDark
                        ? '#1E214A'
                        : '#EEF0FF'
                      : theme.inputBg,
                  },
                ]}>
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: n.unread ? theme.brand : theme.textMuted },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { color: theme.textPrimary }]}>{n.title}</Text>
                  <Text style={[styles.time, { color: theme.textMuted }]}>{n.time}</Text>
                </View>
              </View>
            ))}
            <Pressable
              onPress={() => {
                onMarkAllRead();
                onClose();
              }}
              style={[styles.btn, { backgroundColor: theme.brand }]}>
              <Text style={styles.btnText}>Mark all as read</Text>
            </Pressable>
          </>
        )}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  list: { gap: 10 },
  emptyBox: {
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 14, fontWeight: '700', marginTop: 4 },
  emptySub: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 13,
    borderRadius: 16,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginTop: 5 },
  title: { fontSize: 13.5, fontWeight: '600' },
  time: { fontSize: 11, marginTop: 2 },
  btn: {
    marginTop: 8,
    paddingVertical: 13,
    borderRadius: 999,
    alignItems: 'center',
  },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13.5 },
});
