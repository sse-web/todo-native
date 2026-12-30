import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheetModal } from './BottomSheetModal';
import { useTheme } from '../context/ThemeContext';
import { SSE_AUTH_CONFIG, USE_MOCK_SSE_AUTH } from '../services/sseAuth';

interface SSESignInModalProps {
  visible: boolean;
  onClose: () => void;
  onSignIn: (email?: string) => Promise<void>;
}

export const SSESignInModal: React.FC<SSESignInModalProps> = ({
  visible,
  onClose,
  onSignIn,
}) => {
  const { theme } = useTheme();
  const [email, setEmail] = useState('ayesha.khan@gmail.com');
  const [loading, setLoading] = useState(false);

  const handleContinue = async () => {
    setLoading(true);
    try {
      await onSignIn(email);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheetModal visible={visible} title="SSE Accounts Login" onClose={onClose}>
      <View style={styles.wrap}>
        <View style={[styles.badge, { backgroundColor: theme.brandSoft }]}>
          <Ionicons name="shield-checkmark" size={18} color={theme.brand} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.badgeTitle, { color: theme.brand }]}>Single Sign-On via SSE Accounts</Text>
            <Text style={[styles.badgeSub, { color: theme.textSecondary }]}>
              Redirect: {SSE_AUTH_CONFIG.redirectUri}
            </Text>
          </View>
        </View>

        <Text style={[styles.label, { color: theme.textSecondary }]}>SSE Account Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="you@sse.world"
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
          ]}
        />

        {USE_MOCK_SSE_AUTH && (
          <Text style={[styles.hint, { color: theme.textMuted }]}>
            Dev mode active: signs in locally until your SSE Accounts OAuth client is connected in src/services/sseAuth.ts.
          </Text>
        )}

        <Pressable
          onPress={handleContinue}
          disabled={loading}
          style={[styles.btn, { backgroundColor: theme.brand }]}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="log-in-outline" size={18} color="#FFFFFF" />
              <Text style={styles.btnText}>Continue with SSE Accounts</Text>
            </>
          )}
        </Pressable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
  },
  badgeTitle: { fontSize: 12.5, fontWeight: '700' },
  badgeSub: { fontSize: 11, marginTop: 2 },
  label: { fontSize: 12, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  hint: { fontSize: 11, lineHeight: 16 },
  btn: {
    marginTop: 4,
    paddingVertical: 14,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '700' },
});
