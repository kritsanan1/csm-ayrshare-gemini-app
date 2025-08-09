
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
    primary: '#007AFF',
    secondary: '#34C759',
    accent: '#FF9500',
    danger: '#FF3B30',
    warning: '#FFCC00',
    surface: '#FFFFFF',
    background: '#F8F9FA',
    card: '#FFFFFF',
    text: '#1C1C1E',
    textSecondary: '#8E8E93',
    border: '#C6C6C8',
    shadow: 'rgba(0, 0, 0, 0.1)',
    gradient: ['#007AFF', '#34C759'],
  },
  dark: {
    primary: '#0A84FF',
    secondary: '#30D158',
    accent: '#FF9F0A',
    danger: '#FF453A',
    warning: '#FFD60A',
    surface: '#1C1C1E',
    background: '#000000',
    card: '#2C2C2E',
    text: '#FFFFFF',
    textSecondary: '#8E8E93',
    border: '#38383A',
    shadow: 'rgba(255, 255, 255, 0.1)',
    gradient: ['#0A84FF', '#30D158'],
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
