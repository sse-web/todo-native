import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import type { ScreenName } from '../types';

interface BottomNavProps {
  currentScreen: ScreenName;
  onNavigate: (screen: ScreenName) => void;
  onPressFab: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  onNavigate,
  onPressFab,
}) => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const fourthTab: { id: ScreenName; label: string; icon: keyof typeof Ionicons.glyphMap } =
    currentScreen === 'analytics'
      ? { id: 'analytics', label: 'Analytics', icon: 'bar-chart' }
      : { id: 'calendar', label: 'Calendar', icon: 'calendar' };

  const items: {
    id: ScreenName | 'fab';
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'tasks', label: 'Tasks', icon: 'checkbox' },
    { id: 'fab', label: '', icon: 'add' },
    fourthTab,
    { id: 'profile', label: 'Profile', icon: 'person' },
  ];

  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: theme.navBg,
          borderTopColor: theme.navBorder,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}>
      {items.map(item => {
        if (item.id === 'fab') {
          return (
            <Pressable
              key="fab"
              onPress={onPressFab}
              accessibilityLabel="Quick Create"
              style={({ pressed }) => [
                styles.fab,
                {
                  backgroundColor: theme.brand,
                  transform: [{ scale: pressed ? 0.94 : 1 }],
                },
              ]}>
              <Ionicons name="add" size={28} color="#FFFFFF" />
            </Pressable>
          );
        }

        const active = currentScreen === item.id;
        const iconName = (active ? item.icon : `${item.icon}-outline`) as keyof typeof Ionicons.glyphMap;

        return (
          <Pressable
            key={item.id}
            onPress={() => onNavigate(item.id as ScreenName)}
            style={styles.tabBtn}>
            <Ionicons
              name={iconName}
              size={22}
              color={active ? theme.brand : theme.navInactive}
            />
            <Text
              style={[
                styles.label,
                { color: active ? theme.brand : theme.navInactive },
              ]}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    paddingTop: 8,
    paddingHorizontal: 10,
  },
  tabBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 56,
    gap: 3,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    shadowColor: '#5B5CE6',
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
});
