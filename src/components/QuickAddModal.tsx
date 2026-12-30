import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP } from '../theme/colors';
import type { AccentColor } from '../types';

interface QuickAddModalProps {
  visible: boolean;
  onClose: () => void;
  onNewTask: () => void;
  onNewEvent: () => void;
  onNewGoal: () => void;
  onNewNote: () => void;
}

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  visible,
  onClose,
  onNewTask,
  onNewEvent,
  onNewGoal,
  onNewNote,
}) => {
  const { isDark, theme } = useTheme();

  const items: {
    key: string;
    title: string;
    sub: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: AccentColor;
    onPress: () => void;
  }[] = [
    { key: 'task', title: 'New Task', sub: 'Add to My Tasks', icon: 'checkbox-outline', color: 'indigo', onPress: onNewTask },
    { key: 'event', title: 'New Event', sub: 'Schedule on Calendar', icon: 'calendar-outline', color: 'sky', onPress: onNewEvent },
    { key: 'goal', title: 'New Goal', sub: 'Track milestones', icon: 'flag-outline', color: 'rose', onPress: onNewGoal },
    { key: 'note', title: 'Quick Note', sub: 'Jot down an idea', icon: 'document-text-outline', color: 'amber', onPress: onNewNote },
  ];

  return (
    <BottomSheetModal visible={visible} title="Quick Create" onClose={onClose}>
      <View style={styles.grid}>
        {items.map(it => {
          const acc = ACCENT_MAP[it.color];
          return (
            <Pressable
              key={it.key}
              onPress={it.onPress}
              style={[
                styles.tile,
                { backgroundColor: isDark ? acc.darkBg : acc.lightBg },
              ]}>
              <Ionicons
                name={it.icon}
                size={22}
                color={isDark ? acc.darkText : acc.lightText}
                style={{ marginBottom: 8 }}
              />
              <Text style={[styles.tileTitle, { color: theme.textPrimary }]}>{it.title}</Text>
              <Text style={[styles.tileSub, { color: theme.textSecondary }]}>{it.sub}</Text>
            </Pressable>
          );
        })}
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  tile: {
    width: '47.5%',
    borderRadius: 20,
    padding: 14,
  },
  tileTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  tileSub: {
    fontSize: 11,
    marginTop: 2,
  },
});
