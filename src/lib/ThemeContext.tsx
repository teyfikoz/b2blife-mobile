import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type AppearanceMode, type PaletteName, type ThemeColors, PALETTES } from './theme';

interface ThemeCtx {
  mode: AppearanceMode;
  palette: PaletteName;
  colors: ThemeColors;
  isDark: boolean;
  setMode: (m: AppearanceMode) => void;
  setPalette: (p: PaletteName) => void;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

const MODE_KEY = '@b2blife_appearance_mode';
const PALETTE_KEY = '@b2blife_color_palette';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState<AppearanceMode>('system');
  const [palette, setPaletteState] = useState<PaletteName>('ocean');

  useEffect(() => {
    AsyncStorage.multiGet([MODE_KEY, PALETTE_KEY]).then((pairs) => {
      const m = pairs[0][1] as AppearanceMode | null;
      const p = pairs[1][1] as PaletteName | null;
      if (m && ['system', 'light', 'dark'].includes(m)) setModeState(m);
      if (p && ['ocean', 'midnight', 'signal'].includes(p)) setPaletteState(p);
    }).catch(() => {});
  }, []);

  const isDark = mode === 'system' ? (system !== 'light') : mode === 'dark';
  const colors = PALETTES[palette][isDark ? 'dark' : 'light'];

  const setMode = useCallback((m: AppearanceMode) => {
    setModeState(m);
    AsyncStorage.setItem(MODE_KEY, m).catch(() => {});
  }, []);

  const setPalette = useCallback((p: PaletteName) => {
    setPaletteState(p);
    AsyncStorage.setItem(PALETTE_KEY, p).catch(() => {});
  }, []);

  return (
    <ThemeContext.Provider value={{ mode, palette, colors, isDark, setMode, setPalette }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeCtx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
