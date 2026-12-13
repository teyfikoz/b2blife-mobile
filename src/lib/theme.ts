// ─── Palette & mode types ────────────────────────────────────────────────────
export type PaletteName = 'ocean' | 'midnight' | 'signal';
export type AppearanceMode = 'system' | 'light' | 'dark';

export interface ThemeColors {
  // Backgrounds
  bg: string;
  bgMid: string;
  bgHeader: string;
  // Surfaces
  surface: string;
  surfaceRaised: string;
  surfaceBorder: string;
  // Accent
  accent: string;
  accentLight: string;
  accentDark: string;
  accentMuted: string;
  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  // Status
  success: string;
  warning: string;
  error: string;
  info: string;
  // Tab bar
  tabBg: string;
  tabActive: string;
  tabInactive: string;
  tabBorder: string;
  // Misc accents (always fixed)
  green: string;
  amber: string;
  red: string;
  purple: string;
  cyan: string;
}

const STATUS = {
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  green: '#10B981',
  amber: '#F59E0B',
  red: '#EF4444',
  purple: '#8B5CF6',
  cyan: '#00B4D8',
};

// ─── Palettes ────────────────────────────────────────────────────────────────
export const PALETTES: Record<PaletteName, { dark: ThemeColors; light: ThemeColors; label: string; preview: { bg: string; surface: string; accent: string } }> = {
  ocean: {
    label: 'Ocean',
    preview: { bg: '#081220', surface: '#142A40', accent: '#2DD4BF' },
    dark: {
      bg: '#081220', bgMid: '#102033', bgHeader: '#102033',
      surface: '#142A40', surfaceRaised: '#19354B', surfaceBorder: '#2A4A66',
      accent: '#2DD4BF', accentLight: '#5EEAD4', accentDark: '#0F766E', accentMuted: '#2DD4BF22',
      textPrimary: '#FFFFFF', textSecondary: '#94A3B8', textMuted: '#A0B4C8', textOnAccent: '#081220',
      tabBg: '#081220', tabActive: '#2DD4BF', tabInactive: '#8FA3B5', tabBorder: '#142A40',
      ...STATUS,
    },
    light: {
      bg: '#F3F7FB', bgMid: '#E8EEF7', bgHeader: '#FFFFFF',
      surface: '#FFFFFF', surfaceRaised: '#F8FAFC', surfaceBorder: '#CBD5E1',
      accent: '#0F766E', accentLight: '#0F766E', accentDark: '#115E59', accentMuted: '#0F766E15',
      textPrimary: '#102033', textSecondary: '#475569', textMuted: '#526278', textOnAccent: '#FFFFFF',
      tabBg: '#FFFFFF', tabActive: '#0F766E', tabInactive: '#526278', tabBorder: '#E2E8F0',
      ...STATUS,
    },
  },
  midnight: {
    label: 'Midnight',
    preview: { bg: '#0F0A1A', surface: '#251840', accent: '#C4B5FD' },
    dark: {
      bg: '#0F0A1A', bgMid: '#1A1030', bgHeader: '#1A1030',
      surface: '#251840', surfaceRaised: '#301F50', surfaceBorder: '#3D2A6A',
      accent: '#C4B5FD', accentLight: '#DDD6FE', accentDark: '#7C3AED', accentMuted: '#8B5CF622',
      textPrimary: '#FFFFFF', textSecondary: '#C4B5FD', textMuted: '#BDB0D8', textOnAccent: '#0F0A1A',
      tabBg: '#0F0A1A', tabActive: '#C4B5FD', tabInactive: '#8B7DAD', tabBorder: '#251840',
      ...STATUS,
    },
    light: {
      bg: '#F5F3FF', bgMid: '#EDE9FE', bgHeader: '#FFFFFF',
      surface: '#FFFFFF', surfaceRaised: '#F5F3FF', surfaceBorder: '#DDD6FE',
      accent: '#7C3AED', accentLight: '#8B5CF6', accentDark: '#6D28D9', accentMuted: '#7C3AED15',
      textPrimary: '#1E0A3C', textSecondary: '#4C3575', textMuted: '#654F82', textOnAccent: '#FFFFFF',
      tabBg: '#FFFFFF', tabActive: '#7C3AED', tabInactive: '#6D6086', tabBorder: '#EDE9FE',
      ...STATUS,
    },
  },
  signal: {
    label: 'Signal',
    preview: { bg: '#0A1A12', surface: '#152D1E', accent: '#10B981' },
    dark: {
      bg: '#0A1A12', bgMid: '#0F2419', bgHeader: '#0F2419',
      surface: '#152D1E', surfaceRaised: '#1A3A26', surfaceBorder: '#1E5030',
      accent: '#10B981', accentLight: '#34D399', accentDark: '#059669', accentMuted: '#10B98122',
      textPrimary: '#FFFFFF', textSecondary: '#6EE7B7', textMuted: '#91BF9E', textOnAccent: '#0A1A12',
      tabBg: '#0A1A12', tabActive: '#10B981', tabInactive: '#7AAE8A', tabBorder: '#152D1E',
      ...STATUS,
    },
    light: {
      bg: '#ECFDF5', bgMid: '#D1FAE5', bgHeader: '#FFFFFF',
      surface: '#FFFFFF', surfaceRaised: '#ECFDF5', surfaceBorder: '#A7F3D0',
      accent: '#047857', accentLight: '#10B981', accentDark: '#047857', accentMuted: '#05966915',
      textPrimary: '#064E3B', textSecondary: '#065F46', textMuted: '#36654E', textOnAccent: '#FFFFFF',
      tabBg: '#FFFFFF', tabActive: '#047857', tabInactive: '#496D57', tabBorder: '#D1FAE5',
      ...STATUS,
    },
  },
};

// ─── Legacy Colors (backward-compatible, maps to Ocean dark) ─────────────────
export const Colors = {
  navy: '#0D1B2A',
  navyLight: '#1A2F45',
  navyMid: '#152436',
  blue: '#3B82F6',
  blueLight: '#60A5FA',
  blueDark: '#1D4ED8',
  cyan: '#00B4D8',
  amber: '#F59E0B',
  green: '#10B981',
  red: '#EF4444',
  purple: '#8B5CF6',
  white: '#FFFFFF',
  offWhite: '#F8FAFC',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
  surface: '#152436',
  surfaceRaised: '#1E3348',
  surfaceBorder: '#2A4A66',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#3B82F6',
  textPrimary: '#FFFFFF',
  textSecondary: '#94A3B8',
  textMuted: '#64748B',
  textDark: '#0D1B2A',
};

export const Typography = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 34,
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.7,
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

export const Shadow = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  lg: {
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
};
