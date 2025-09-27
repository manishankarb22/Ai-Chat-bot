import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

// Define comprehensive theme colors
const THEME_COLORS = {
  light: {
    // Background colors - Clean ChatGPT light theme
    primary: '#ffffff',      // Pure white background
    secondary: '#f7f7f8',    // Light gray for cards
    tertiary: '#f9fafb',     // Very light gray for panels
    sidebar: '#f7f7f8',      // Sidebar background
    messageUser: '#f7f7f8',  // User message background
    messageBot: '#ffffff',   // Bot message background
    
    // Text colors - ChatGPT light theme
    textPrimary: '#0d0d0d',  // Near black for primary text
    textSecondary: '#4a4a4a', // Dark gray for secondary text
    textMuted: '#8e8ea0',     // Muted gray for less important text
    textInverse: '#ffffff',   // White for inverse
    
    // Border colors - ChatGPT light borders
    border: '#e5e5e5',       // Subtle border color
    borderLight: '#f0f0f0',  // Very light border for separation
    borderFocus: '#10a37f',  // ChatGPT green accent for focus
    
    // Interactive colors - ChatGPT style
    hover: '#f7f7f8',        // Hover state background
    active: '#e5e5e5',       // Active state background
    accent: '#10a37f',       // ChatGPT signature green
    accentHover: '#0d8f71',  // Darker green for hover
    
    // Status colors - ChatGPT palette
    error: '#ef4444',        // Red for errors
    success: '#10a37f',      // Green for success
    warning: '#f59e0b',      // Amber for warnings
    info: '#3b82f6'          // Blue for info
  },
  dark: {
    // Background colors - ChatGPT-inspired
    primary: '#171717',      // Deep charcoal background
    secondary: '#1e1e1e',    // Slightly lighter for cards
    tertiary: '#2a2a2a',     // Dark gray for panels
    sidebar: '#171717',      // Sidebar background
    messageUser: '#2a2a2a',  // User message background
    messageBot: '#1e1e1e',   // Bot message background
    
    // Text colors - ChatGPT style
    textPrimary: '#ececf1',   // Soft white for primary text
    textSecondary: '#c5c5d2', // Light gray for secondary text
    textMuted: '#8e8ea0',     // Muted gray for less important text
    textInverse: '#171717',   // Dark background for inverse
    
    // Border colors - ChatGPT subtle borders
    border: '#2a2a2a',       // Subtle border color
    borderLight: '#3a3a3a',  // Lighter border for separation
    borderFocus: '#10a37f',  // ChatGPT green accent for focus
    
    // Interactive colors - ChatGPT style
    hover: '#2a2a2a',        // Hover state background
    active: '#3a3a3a',       // Active state background
    accent: '#10a37f',       // ChatGPT signature green
    accentHover: '#0d8f71',  // Darker green for hover
    
    // Status colors - ChatGPT palette
    error: '#ef4444',        // Red for errors
    success: '#10a37f',      // Green for success
    warning: '#f59e0b',      // Amber for warnings
    info: '#3b82f6'          // Blue for info
  }
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDark, setIsDark] = useState(() => {
    // Check localStorage first, then system preference
    const saved = localStorage.getItem('theme');
    if (saved) {
      return saved === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const theme = isDark ? 'dark' : 'light';
    const colors = THEME_COLORS[theme];
    
    // Apply theme class
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    
    // Set CSS custom properties for dynamic theming
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key}`, value);
    });
    
    localStorage.setItem('theme', theme);
  }, [isDark]);

  const toggleTheme = () => {
    setIsDark(prev => !prev);
  };

  const getCurrentColors = () => {
    return THEME_COLORS[isDark ? 'dark' : 'light'];
  };

  const value = {
    isDark,
    toggleTheme,
    theme: isDark ? 'dark' : 'light',
    colors: getCurrentColors(),
    THEME_COLORS
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Export the context for advanced use cases
export { ThemeContext as default };
