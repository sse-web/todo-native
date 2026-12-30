import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { BottomSheetModal } from './BottomSheetModal';
import { AppIcon } from './AppIcon';
import { useTheme } from '../context/ThemeContext';
import {
  APP_PACKAGE_ID,
  checkForSSEStoreUpdate,
  loadUpdaterState,
  parseLocalPatchInput,
  saveUpdaterState,
  SSE_STORES_BASE_URL,
  type PatchManifest,
  type UpdaterState,
} from '../services/updater';

interface UpdateModalProps {
  visible: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export const UpdateModal: React.FC<UpdateModalProps> = ({ visible, onClose, onToast }) => {
  const { theme } = useTheme();
  const [updater, setUpdater] = useState<UpdaterState | null>(null);
  const [checking, setChecking] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [patchInput, setPatchInput] = useState('');
  const [available, setAvailable] = useState<PatchManifest | null>(null);

  useEffect(() => {
    if (!visible) return;
    loadUpdaterState().then(s => {
      setUpdater(s);
      setStatusMsg(
        s.testingMode
          ? 'Testing mode ON — remote check to sse-stores.vercel.app is paused.'
          : 'Ready to check sse-stores.vercel.app for updates.',
      );
    });
  }, [visible]);

  const toggleTestingMode = async (val: boolean) => {
    if (!updater) return;
    const next = { ...updater, testingMode: val };
    setUpdater(next);
    await saveUpdaterState(next);
    setAvailable(null);
    setStatusMsg(
      val
        ? 'Testing mode ON — remote check to sse-stores.vercel.app is paused.'
        : `Live mode ON — checks ${SSE_STORES_BASE_URL}`,
    );
  };

  const handleCheckUpdates = async () => {
    if (!updater) return;
    setChecking(true);
    setAvailable(null);
    try {
      const result = await checkForSSEStoreUpdate(updater);
      setAvailable(result);
      setStatusMsg(result.releaseNotes ?? 'Check complete.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Unable to reach SSE Stores.');
    } finally {
      setChecking(false);
    }
  };

  const handleUploadPatch = async () => {
    if (!updater) return;
    try {
      const patch = parseLocalPatchInput(patchInput, `${updater.installedVersion}-patch`);
      const next: UpdaterState = {
        ...updater,
        installedVersion: patch.version,
        installedVersionCode: patch.versionCode,
        installedSha: patch.sha256,
        appliedPatches: [patch, ...updater.appliedPatches].slice(0, 5),
      };
      setUpdater(next);
      await saveUpdaterState(next);
      setPatchInput('');
      setStatusMsg(`Patch applied locally: v${patch.version} (${patch.patchFormat})`);
      onToast(`Local patch v${patch.version} staged!`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Invalid patch payload.');
    }
  };

  return (
    <BottomSheetModal visible={visible} title="App Updates & Patches" onClose={onClose}>
      {!updater ? (
        <ActivityIndicator color={theme.brand} style={{ padding: 24 }} />
      ) : (
        <View style={styles.wrap}>
          {/* Current Version Card */}
          <View style={[styles.infoCard, { backgroundColor: theme.brandSoft, borderColor: theme.border }]}>
            <AppIcon name="shield-checkmark" size={20} color={theme.brand} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.infoTitle, { color: theme.textPrimary }]}>
                SSE To-Do v{updater.installedVersion}
              </Text>
              <Text style={[styles.infoSub, { color: theme.textSecondary }]}>
                {APP_PACKAGE_ID} • {updater.testingMode ? 'Testing Mode' : 'SSE Stores Live'}
              </Text>
            </View>
          </View>

          {/* Testing Mode Toggle */}
          <View style={[styles.switchRow, { backgroundColor: theme.inputBg }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Testing Mode (Skip Remote Check)</Text>
              <Text style={[styles.rowSub, { color: theme.textMuted }]}>
                Disables auto version checks on sse-stores.vercel.app
              </Text>
            </View>
            <Switch
              value={updater.testingMode}
              onValueChange={toggleTestingMode}
              trackColor={{ false: theme.border, true: theme.brand }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Check Updates Button */}
          <Pressable
            onPress={handleCheckUpdates}
            disabled={checking}
            style={[styles.secondaryBtn, { backgroundColor: theme.surfaceMuted, borderColor: theme.border }]}>
            {checking ? (
              <ActivityIndicator size="small" color={theme.brand} />
            ) : (
              <AppIcon name="refresh-outline" size={17} color={theme.textPrimary} />
            )}
            <Text style={[styles.secondaryBtnText, { color: theme.textPrimary }]}>
              {updater.testingMode ? 'Check Status (Paused)' : 'Check SSE Stores for Updates'}
            </Text>
          </Pressable>

          {statusMsg && (
            <View style={[styles.statusBox, { backgroundColor: theme.inputBg, borderColor: theme.border }]}>
              <Text style={[styles.statusText, { color: theme.textSecondary }]}>{statusMsg}</Text>
            </View>
          )}

          {available && (available.mode === 'patch' || available.mode === 'full') && (
            <Pressable
              onPress={() => onToast(`Ready to download ${available.mode} v${available.version}`)}
              style={[styles.primaryBtn, { backgroundColor: theme.brand }]}>
              <AppIcon name="cloud-download-outline" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>
                Install {available.mode === 'patch' ? 'SSEDIFF1 Patch' : 'Full APK'} v{available.version}
              </Text>
            </Pressable>
          )}

          {/* Local Patch Upload Section (Testing Mode) */}
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>
            Upload Local Patch (Testing)
          </Text>
          <Text style={[styles.rowSub, { color: theme.textMuted }]}>
            Paste a local patch manifest JSON or enter a `.patch` / `.apk` file path to test patching offline without hitting sse-stores.vercel.app.
          </Text>
          <TextInput
            value={patchInput}
            onChangeText={setPatchInput}
            multiline
            placeholder={'e.g., {"version":"1.0.1","patchFormat":"SSEDIFF1","savingsPercent":72}'}
            placeholderTextColor={theme.textMuted}
            style={[
              styles.patchInput,
              { backgroundColor: theme.inputBg, borderColor: theme.border, color: theme.textPrimary },
            ]}
            textAlignVertical="top"
          />
          <Pressable
            onPress={handleUploadPatch}
            style={[styles.primaryBtn, { backgroundColor: theme.brand }]}>
            <AppIcon name="cloud-upload-outline" size={18} color="#FFFFFF" />
            <Text style={styles.primaryBtnText}>Upload &amp; Apply Local Patch</Text>
          </Pressable>

          {/* Applied Patches History */}
          {updater.appliedPatches.length > 0 && (
            <View style={{ gap: 6, marginTop: 4 }}>
              <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Staged Patches</Text>
              {updater.appliedPatches.map((p, i) => (
                <View key={`${p.version}_${i}`} style={[styles.patchRow, { backgroundColor: theme.inputBg }]}>
                  <Text style={[styles.patchRowText, { color: theme.textPrimary }]}>
                    v{p.version} ({p.patchFormat ?? 'PATCH'})
                  </Text>
                  <Text style={[styles.rowSub, { color: theme.textMuted }]}>{p.source}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </BottomSheetModal>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 10 },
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
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 14,
  },
  rowTitle: { fontSize: 13, fontWeight: '600' },
  rowSub: { fontSize: 11, lineHeight: 15, marginTop: 2 },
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
  statusBox: { padding: 10, borderRadius: 12, borderWidth: 1 },
  statusText: { fontSize: 12, lineHeight: 17 },
  divider: { height: 1, marginVertical: 4 },
  sectionTitle: { fontSize: 13.5, fontWeight: '700' },
  patchInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 12.5,
    minHeight: 72,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 999,
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700' },
  patchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  patchRowText: { fontSize: 12, fontWeight: '600' },
});
