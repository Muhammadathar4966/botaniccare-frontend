import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { THEMES, ThemeColors, ThemeName as ThemeNameType } from '../theme/colors';

export type ThemeName = ThemeNameType; // green | blue | purple | classicGreen

type ThemeContextType = {
  themeName: ThemeName;
  colors: ThemeColors;
  setTheme: (theme: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeName, setThemeName] = useState<ThemeName>('green');

  // 🔁 Load saved theme from AsyncStorage
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem('APP_THEME');
      if (saved && THEMES[saved as ThemeName]) {
        setThemeName(saved as ThemeName);
      }
    })();
  }, []);

  // 🎨 Set theme globally
  const setTheme = async (theme: ThemeName) => {
    if (THEMES[theme]) {
      setThemeName(theme);
      await AsyncStorage.setItem('APP_THEME', theme);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        themeName,
        colors: THEMES[themeName],
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

// 🔹 Custom hook to use theme
export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
};
