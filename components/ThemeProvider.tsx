
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeContextType {
  theme: 'light' | 'dark' | 'auto';
  isDark: boolean;
  setTheme: (theme: 'light' | 'dark' | 'auto') => void;
  colors: any;
}

const themes = {
  light: {
    primary: '#6366F1',
    secondary: '#10B981',
    accent: '#F59E0B',
    danger: '#EF4444',
    warning: '#F59E0B',
    success: '#10B981',
    surface: '#FFFFFF',
    background: '#FAFBFC',
    card: '#FFFFFF',
    cardElevated: '#FFFFFF',
    text: '#1F2937',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#E5E7EB',
    borderLight: '#F3F4F6',
    shadow: 'rgba(0, 0, 0, 0.1)',
    shadowLight: 'rgba(0, 0, 0, 0.05)',
    gradient: ['#6366F1', '#8B5CF6', '#A855F7'],
    gradientSecondary: ['#10B981', '#059669'],
    overlay: 'rgba(0, 0, 0, 0.4)',
    highlight: '#F3F4F6',
  },
  dark: {
    primary: '#818CF8',
    secondary: '#34D399',
    accent: '#FBBF24',
    danger: '#F87171',
    warning: '#FBBF24',
    success: '#34D399',
    surface: '#1F2937',
    background: '#111827',
    card: '#1F2937',
    cardElevated: '#374151',
    text: '#F9FAFB',
    textSecondary: '#D1D5DB',
    textMuted: '#9CA3AF',
    border: '#374151',
    borderLight: '#4B5563',
    shadow: 'rgba(0, 0, 0, 0.25)',
    shadowLight: 'rgba(0, 0, 0, 0.15)',
    gradient: ['#818CF8', '#A78BFA', '#C084FC'],
    gradientSecondary: ['#34D399', '#10B981'],
    overlay: 'rgba(0, 0, 0, 0.6)',
    highlight: '#374151',
  },
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [theme, setThemeState] = useState<'light' | 'dark' | 'auto'>('auto');

  const isDark = theme === 'auto' ? systemColorScheme === 'dark' : theme === 'dark';
  const colors = themes[isDark ? 'dark' : 'light'];

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('app_theme');
      if (savedTheme) {
        setThemeState(savedTheme as 'light' | 'dark' | 'auto');
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const setTheme = async (newTheme: 'light' | 'dark' | 'auto') => {
    try {
      await AsyncStorage.setItem('app_theme', newTheme);
      setThemeState(newTheme);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, setTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
