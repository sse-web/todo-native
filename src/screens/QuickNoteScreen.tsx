import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppData } from '../context/AppDataContext';
import { useTheme } from '../context/ThemeContext';
import { ACCENT_MAP, NOTE_COLORS } from '../theme/colors';
import type { NoteColorId, NoteItem } from '../types';

interface QuickNoteScreenProps {
  onBack: () => void;
}

export const QuickNoteScreen: React.FC<QuickNoteScreenProps> = ({ onBack }) => {
  const { isDark, theme } = useTheme();
  const { notes, saveNote, deleteNote } = useAppData();
  const insets = useSafeAreaInsets();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('Small steps every day lead to big results. Keep going! ✨');
  const [colorId, setColorId] = useState<NoteColorId>('white');

  const selectedColor = NOTE_COLORS.find(c => c.id === colorId) ?? NOTE_COLORS[0];
  const cardBg = isDark ? selectedColor.darkBg : selectedColor.lightBg;

  const handleSave = () => {
    const cleanTitle = title.trim() || body.trim().slice(0, 26) || 'Untitled Note';
    const saved = saveNote({
      id: editingId ?? undefined,
      title: cleanTitle,
      body,
      colorId,
      colorKey: colorId === 'mint' ? 'emerald' : colorId === 'sky' ? 'sky' : colorId === 'amber' ? 'amber' : colorId === 'pink' ? 'rose' : 'indigo',
    });
    setEditingId(saved.id);
  };

  const handleNewBlank = () => {
    setEditingId(null);
    setTitle('');
    setBody('');
    setColorId('white');
  };

  const handleSelectNote = (n: NoteItem) => {
    setEditingId(n.id);
    setTitle(n.title);
    setBody(n.body);
    setColorId(n.colorId);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 10 }]}
        showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Pressable onPress={onBack} style={styles.iconBtn}>
              <Ionicons name="arrow-back" size={22} color={theme.textPrimary} />
            </Pressable>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Quick Note</Text>
          </View>
          <View style={styles.headerRight}>
            {editingId && (
              <Pressable
                onPress={() => {
                  deleteNote(editingId);
                  handleNewBlank();
                }}
                style={styles.iconBtn}>
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </Pressable>
            )}
            <Pressable onPress={handleSave} style={styles.iconBtn}>
              <Ionicons name="checkmark" size={24} color={theme.textPrimary} />
            </Pressable>
          </View>
        </View>

        {editingId && (
          <View style={[styles.editBanner, { backgroundColor: theme.brandSoft }]}>
            <Text style={[styles.editBannerText, { color: theme.brand }]}>
              Editing saved note — tap ✓ to update
            </Text>
            <Pressable onPress={handleNewBlank}>
              <Text style={[styles.editBannerAction, { color: theme.brand }]}>New</Text>
            </Pressable>
          </View>
        )}

        {/* Editor Card */}
        <View style={[styles.editorCard, { backgroundColor: cardBg, borderColor: theme.border }]}>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="Write something..."
            placeholderTextColor={theme.textMuted}
            style={[styles.titleInput, { color: theme.textSecondary }]}
          />
          <TextInput
            value={body}
            onChangeText={setBody}
            multiline
            placeholder="Start typing your note..."
            placeholderTextColor={theme.textMuted}
            style={[styles.bodyInput, { color: theme.textPrimary }]}
            textAlignVertical="top"
          />

          {/* Formatting Quick Helpers */}
          <View style={[styles.toolbar, { backgroundColor: theme.surfaceMuted }]}>
            {['B', 'I', 'U', 'S'].map(label => (
              <Pressable
                key={label}
                onPress={() => setBody(prev => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}`)}
                style={styles.fmtBtn}>
                <Text style={[styles.fmtText, { color: theme.textPrimary }]}>{label}</Text>
              </Pressable>
            ))}
            <Pressable onPress={() => setBody(prev => `${prev}\n• `)} style={styles.fmtBtn}>
              <Ionicons name="list-outline" size={18} color={theme.textPrimary} />
            </Pressable>
            <Pressable onPress={() => setBody(prev => `${prev}\n1. `)} style={styles.fmtBtn}>
              <Ionicons name="reorder-three-outline" size={20} color={theme.textPrimary} />
            </Pressable>
          </View>

          {/* Color Swatches */}
          <View style={styles.swatches}>
            {NOTE_COLORS.map(c => {
              const selected = colorId === c.id;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => setColorId(c.id)}
                  style={[
                    styles.swatch,
                    {
                      backgroundColor: c.swatch,
                      borderWidth: selected ? 2.5 : 1,
                      borderColor: selected ? theme.textPrimary : theme.border,
                    },
                  ]}
                />
              );
            })}
          </View>
        </View>

        {/* Recent Notes */}
        <Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>Recent Notes</Text>
        <View style={{ gap: 10 }}>
          {notes.map(n => {
            const acc = ACCENT_MAP[n.colorKey];
            const isActive = editingId === n.id;
            return (
              <Pressable
                key={n.id}
                onPress={() => handleSelectNote(n)}
                style={[
                  styles.noteCard,
                  {
                    backgroundColor: theme.surface,
                    borderColor: isActive ? theme.brand : theme.border,
                  },
                ]}>
                <View style={[styles.noteIcon, { backgroundColor: isDark ? acc.darkBg : acc.lightBg }]}>
                  <Ionicons
                    name={n.icon as keyof typeof Ionicons.glyphMap}
                    size={20}
                    color={isDark ? acc.darkText : acc.lightText}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.noteTitle, { color: theme.textPrimary }]}>{n.title}</Text>
                  <Text style={[styles.noteDate, { color: theme.textMuted }]}>{n.date}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Floating + New Note Button */}
      <Pressable
        onPress={handleNewBlank}
        style={[
          styles.fab,
          { backgroundColor: theme.brand, bottom: Math.max(insets.bottom, 18) + 8 },
        ]}>
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 100, gap: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  iconBtn: { padding: 6 },
  title: { fontSize: 20, fontWeight: '700' },
  editBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  editBannerText: { fontSize: 12, fontWeight: '600' },
  editBannerAction: { fontSize: 12, fontWeight: '700', textDecorationLine: 'underline' },
  editorCard: { borderRadius: 24, padding: 16, borderWidth: 1 },
  titleInput: { fontSize: 13.5, fontWeight: '600', marginBottom: 6 },
  bodyInput: { fontSize: 15, lineHeight: 22, minHeight: 112 },
  toolbar: {
    marginTop: 14,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
  },
  fmtBtn: { paddingHorizontal: 8, paddingVertical: 4 },
  fmtText: { fontSize: 14, fontWeight: '700' },
  swatches: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingHorizontal: 4 },
  swatch: { width: 26, height: 26, borderRadius: 13 },
  sectionTitle: { fontSize: 15, fontWeight: '700' },
  noteCard: {
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  noteTitle: { fontSize: 14.5, fontWeight: '700' },
  noteDate: { fontSize: 11.5, marginTop: 2 },
  fab: {
    position: 'absolute',
    right: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
});
