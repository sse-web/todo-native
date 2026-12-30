import type { AccentColor, NoteColorId } from '../types';

export interface ThemePalette {
  mode: 'light' | 'dark';
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  brand: string;
  brandDark: string;
  brandSoft: string;
  navy: string;
  navyDeep: string;
  success: string;
  danger: string;
  warning: string;
  info: string;
  navBg: string;
  navBorder: string;
  navInactive: string;
  inputBg: string;
  ringTrack: string;
  shadowColor: string;
  onboardingTop: string;
  onboardingBottom: string;
}

export const LIGHT_THEME: ThemePalette = {
  mode: 'light',
  bg: '#F6F7FB',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#ECEFF6',
  border: '#E8ECF4',
  textPrimary: '#111827',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  brand: '#5B5CE6',
  brandDark: '#4A4BD4',
  brandSoft: '#EEF0FF',
  navy: '#161F3B',
  navyDeep: '#0F172A',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
  navBg: '#FFFFFF',
  navBorder: '#EEF1F6',
  navInactive: '#94A3B8',
  inputBg: '#F1F4FA',
  ringTrack: '#EEF0FF',
  shadowColor: '#161F3B',
  onboardingTop: '#EEF2FF',
  onboardingBottom: '#E6ECFF',
};

export const DARK_THEME: ThemePalette = {
  mode: 'dark',
  bg: '#090E1A',
  surface: '#111827',
  surfaceElevated: '#182235',
  surfaceMuted: '#1E293B',
  border: '#22304A',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  brand: '#6D6EF2',
  brandDark: '#5B5CE6',
  brandSoft: '#1E214A',
  navy: '#0D1326',
  navyDeep: '#080C18',
  success: '#34D399',
  danger: '#F87171',
  warning: '#FBBF24',
  info: '#60A5FA',
  navBg: '#0F172A',
  navBorder: '#1E293B',
  navInactive: '#64748B',
  inputBg: '#182235',
  ringTrack: '#1E293B',
  shadowColor: '#000000',
  onboardingTop: '#0F172A',
  onboardingBottom: '#090E1A',
};

export const ACCENT_MAP: Record<
  AccentColor,
  { solid: string; lightBg: string; darkBg: string; lightText: string; darkText: string }
> = {
  indigo: {
    solid: '#5B5CE6',
    lightBg: '#EEF0FF',
    darkBg: '#1E214A',
    lightText: '#5B5CE6',
    darkText: '#A5B4FC',
  },
  emerald: {
    solid: '#10B981',
    lightBg: '#E6F8F0',
    darkBg: '#0B2B22',
    lightText: '#10B981',
    darkText: '#6EE7B7',
  },
  amber: {
    solid: '#F59E0B',
    lightBg: '#FEF4E2',
    darkBg: '#2D210B',
    lightText: '#D97706',
    darkText: '#FCD34D',
  },
  sky: {
    solid: '#3B82F6',
    lightBg: '#E7F4FE',
    darkBg: '#0E243C',
    lightText: '#2563EB',
    darkText: '#93C5FD',
  },
  rose: {
    solid: '#EC4899',
    lightBg: '#FDECF3',
    darkBg: '#2E1325',
    lightText: '#DB2777',
    darkText: '#F9A8D4',
  },
};

export const NOTE_COLORS: { id: NoteColorId; swatch: string; lightBg: string; darkBg: string }[] = [
  { id: 'white', swatch: '#FFFFFF', lightBg: '#FFFFFF', darkBg: '#111827' },
  { id: 'sky', swatch: '#4EB5E6', lightBg: '#F0F9FF', darkBg: '#0C2338' },
  { id: 'mint', swatch: '#6CD4A0', lightBg: '#ECFDF5', darkBg: '#0B2922' },
  { id: 'amber', swatch: '#F5C469', lightBg: '#FFFBEB', darkBg: '#2A200B' },
  { id: 'pink', swatch: '#F27EA9', lightBg: '#FDF2F8', darkBg: '#2D1224' },
  { id: 'lavender', swatch: '#C5CAE9', lightBg: '#EEF2FF', darkBg: '#1B1C3A' },
];
