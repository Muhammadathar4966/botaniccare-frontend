export type ThemeName = 'green' | 'blue' | 'purple' | 'classicGreen';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  backgroundLight: string;
  card: string;
  text: string;
  textSecondary: string;
  textLight: string;
  border: string;
  placeholder: string;
  inputBackground: string;
  danger: string;
  warning: string;
  info: string;
  success: string; // ✅ added
  homeGradientStart?: string; // optional for Home Screen
  homeGradientEnd?: string;   // optional for Home Screen
  homeButton?: string;        // optional for Home Screen
  shadow: string;
}

export const THEMES: Record<ThemeName, ThemeColors> = {
  green: {
    primary: '#4CAF50',
    secondary: '#2E7D32',
    background: '#E8F5E9',
    backgroundLight: '#F1F8F4',
    card: '#FFFFFF',
    text: '#1B5E20',
    textSecondary: '#558B2F',
    textLight: '#FFFFFF',
    border: '#C8E6C9',
    placeholder: '#81C784',
    inputBackground: '#F5F5F5',
    danger: '#E53935',
    warning: '#FFC107',
    info: '#009688',
    success: '#4CAF50', // ✅ added
    homeGradientStart: '#E0F2F1',
    homeGradientEnd: '#80CBC4',
    homeButton: '#00796B',
    shadow: '#000000',
  },

  blue: {
    primary: '#2196F3',
    secondary: '#1565C0',
    background: '#E3F2FD',
    backgroundLight: '#F1F7FE',
    card: '#FFFFFF',
    text: '#0D47A1',
    textSecondary: '#1976D2',
    textLight: '#FFFFFF',
    border: '#BBDEFB',
    placeholder: '#64B5F6',
    inputBackground: '#F5F5F5',
    danger: '#E53935',
    warning: '#FFC107',
    info: '#0288D1',
    success: '#2196F3', // ✅ added
    homeGradientStart: '#E3F2FD',
    homeGradientEnd: '#90CAF9',
    homeButton: '#1976D2',
    shadow: '#000000',
  },

  purple: {
    primary: '#9C27B0',
    secondary: '#6A1B9A',
    background: '#F3E5F5',
    backgroundLight: '#FAF3FB',
    card: '#FFFFFF',
    text: '#4A148C',
    textSecondary: '#7B1FA2',
    textLight: '#FFFFFF',
    border: '#E1BEE7',
    placeholder: '#BA68C8',
    inputBackground: '#F5F5F5',
    danger: '#E53935',
    warning: '#FFC107',
    info: '#8E24AA',
    success: '#9C27B0', // ✅ added
    homeGradientStart: '#F3E5F5',
    homeGradientEnd: '#CE93D8',
    homeButton: '#7B1FA2',
    shadow: '#000000',
  },

  classicGreen: { 
    primary: '#00796B',
    secondary: '#004D40',
    background: '#E0F2F1',
    backgroundLight: '#B2DFDB',
    card: '#FFFFFF',
    text: '#004D40',
    textSecondary: '#00796B',
    textLight: '#FFFFFF',
    border: '#B2DFDB',
    placeholder: '#4DB6AC',
    inputBackground: '#F5F5F5',
    danger: '#E53935',
    warning: '#FFC107',
    info: '#00796B',
    success: '#00796B', // ✅ added
    homeGradientStart: '#E0F2F1',
    homeGradientEnd: '#80CBC4',
    homeButton: '#00796B',
    shadow: '#000000',
  },
};
