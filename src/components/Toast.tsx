import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

export const Toast: React.FC<{ message: string | null }> = ({ message }) => {
  const insets = useSafeAreaInsets();
  const { isDark } = useTheme();

  if (!message) return null;

  return (
    <View pointerEvents="none" style={[styles.wrapper, { top: insets.top + 12 }]}>
      <View
        style={[
          styles.pill,
          { backgroundColor: isDark ? '#1E293B' : '#161F3B' },
        ]}>
        <View style={styles.dot} />
        <Text style={styles.text}>{message}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 99,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    elevation: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 12.5,
    fontWeight: '600',
  },
});
