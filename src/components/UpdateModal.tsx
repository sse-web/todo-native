import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import {
  APP_PACKAGE_ID,
  APP_VERSION,
  APP_VERSION_CODE,
  checkForSSEStoreUpdate,
  formatBytes,
  getStoreAppPageUrl,
  openUpdateDownload,
  SSE_STORES_BASE_URL,
  type SSEStoreUpdateResult,
} from '../services/updater';

interface UpdateModalProps {
  visible: boolean;
  initialResult?: SSEStoreUpdateResult | null;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({
  visible,
  initialResult,
  onClose,
  onToast,
}) => {
  const { theme } = useTheme();
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<SSEStoreUpdateResult | null>(initialResult ?? null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runCheck = async (forceRefresh = false) => {
    setChecking(true);
    setErrorMsg(null);
    try {
      const res = await checkForSSEStoreUpdate({ forceRefresh });
      setResult(res);
      if (res.error) setErrorMsg(res.error);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to reach SSE Stores.');
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!visible) return;
    if (initialResult) {
      setResult(initialResult);
      setErrorMsg(initialResult.error ?? null);
    } else {
      void runCheck(false);
    }
  }, [visible, initialResult]);

  const handleInstall = async () => {
    const apkUrl = result?.latest?.apk?.url;
    if (!apkUrl) {
      onToast('No APK download URL found in release manifest.');
      return;
    }
    try {
      await openUpdateDownload(apkUrl);
      onToast(`Downloading v${result?.latest?.version} from SSE Stores…`);
    } catch {
      onToast('Could not open update download link.');
    }
  };

  const latest = result?.latest ?? null;
  const hasUpdate = Boolean(result?.updateAvailable && latest?.apk?.url);

  return (
    <BottomSheetModal visible={visible} title="App Updates" onClose={onClose}>
      <View style={styles.wrap}>
        {/* Current Version Card */}
        <View style={[styles.infoCard, { backgroundColor: theme.brandSoft, borderColor: theme.border }]}>
          <AppIcon name="shield-checkmark" size={20} color={theme.brand} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.infoTitle, { color: theme.textPrimary }]}>
              SSE To-Do v{APP_VERSION} ({APP_VERSION_CODE})
            </Text>
            <Text style={[styles.infoSub, { color: theme.textSecondary }]}>
              {APP_PACKAGE_ID} • {SSE_STORES_BASE_URL.replace(/^https?:\/\//, '')}
            </Text>
          </View>
        </View>

        {/* Live Update Status */}
        {checking ? (
          <View style={[styles.statusBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <ActivityIndicator size="small" color={theme.brand} />
            <Text style={[styles.statusText, { color: theme.textSecondary }]}>
              Checking SSE Stores for updates…
            </Text>
          </View>
        ) : errorMsg ? (
          <View style={[styles.statusBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <AppIcon name="alert-circle-outline" size={18} color="#F59E0B" />
            <Text style={[styles.statusText, { color: theme.textSecondary, flex: 1 }]}>
              {errorMsg}
            </Text>
          </View>
        ) : hasUpdate && latest ? (
          <View style={[styles.updateCard, { backgroundColor: theme.inputBg, borderColor: theme.brand }]}>
            <Text style={[styles.updateHeading, { color: theme.brand }]}>
              New Update Available — v{latest.version}
            </Text>
            <Text style={[styles.updateMeta, { color: theme.textMuted }]}>
              Build {latest.versionCode} • APK size {formatBytes(latest.apk.size)}
              {latest.patches.length > 0 ? ` • ${latest.patches.length} delta patch(es) ready` : ''}
            </Text>
            {!!latest.notes && (
              <Text style={[styles.notesText, { color: theme.textPrimary }]}>{latest.notes}</Text>
            )}
            <Pressable
              onPress={handleInstall}
              style={[styles.primaryBtn, { backgroundColor: theme.brand }]}>
              <AppIcon name="cloud-download-outline" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Download &amp; Install v{latest.version}</Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.statusBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
            <AppIcon name="checkmark-circle" size={18} color="#10B981" />
            <Text style={[styles.statusText, { color: theme.textSecondary, flex: 1 }]}>
              You are on the latest version of SSE To-Do.
            </Text>
          </View>
        )}

        {/* Action Buttons */}
        <Pressable
          onPress={() => runCheck(true)}
          disabled={checking}
          style={[styles.secondaryBtn, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
          <AppIcon name="refresh-outline" size={17} color={theme.textPrimary} />
          <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
            Check Again
          </Text>
        </Pressable>

        <Pressable
          onPress={() => void Linking.openURL(getStoreAppPageUrl())}
          style={styles.storeLink}>
          <Text style={[styles.storeLinkText, { color: theme.brand }]}>
            Open SSE To-Do on SSE Stores →
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  infoTitle: { fontSize: 14, fontWeight: '700' },
  infoSub: { fontSize: 11, marginTop: 2 },
  statusBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  statusText: { fontSize: 12.5, lineHeight: 18 },
  updateCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 8,
  },
  updateHeading: { fontSize: 14.5, fontWeight: '800' },
  updateMeta: { fontSize: 11.5 },
  notesText: { fontSize: 12.5, lineHeight: 18, marginTop: 2 },
  primaryBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 999,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 999,
    borderWidth: 1,
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '700' },
  storeLink: { alignItems: 'center', paddingVertical: 4 },
  storeLinkText: { fontSize: 12.5, fontWeight: '600' },
});
