import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';
import type { SSEUser } from '../types';

interface ProfileEditModalProps {
  visible: boolean;
  user: SSEUser | null;
  onClose: () => void;
  onSave: (updates: { fullName: string; email: string; streak: number }) => void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  visible,
  user,
  onClose,
  onSave,
}) => {
  const { theme } = useTheme();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [streak, setStreak] = useState('0');

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
      setStreak(String(user.streak));
    }
  }, [user, visible]);

  const handleSave = () => {
    if (!fullName.trim()) return;
    onSave({
      fullName: fullName.trim(),
      email: email.trim() || user?.email || '',
      streak: Math.max(0, parseInt(streak, 10) || 0),
    });
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} title="Edit Profile" onClose={onClose}>
      <View style={styles.form}>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Full Name</Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
        />
        <Text style={[styles.label, { color: theme.textSecondary }]}>Email (SSE Accounts)</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
        />
        <Text style={[styles.label, { color: theme.textSecondary }]}>Days Streak</Text>
        <TextInput
          value={streak}
          onChangeText={setStreak}
          keyboardType="number-pad"
          placeholderTextColor={theme.textMuted}
          style={[styles.input, { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary }]}
        />
        <Pressable onPress={handleSave} style={[styles.saveBtn, { backgroundColor: theme.brand }]}>
          <Text style={styles.saveText}>Save Profile</Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  form: { gap: 10 },
  label: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  saveBtn: {
    marginTop: 12,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
