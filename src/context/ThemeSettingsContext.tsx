import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';

export type AccentColor = 'cyan' | 'purple' | 'emerald' | 'blue' | 'pink' | 'amber';

export interface ThemeColors {
  primary: string;
  secondary: string;
  glow: string;
  text: string;
  textHover: string;
  bg: string;
  bgHover: string;
  bgLight: string;
  border: string;
  borderHover: string;
  gradient: string;
  badge: string;
  ring: string;
}

export interface AppSettings {
  accentColor: AccentColor;
  themeMode: 'dark' | 'light';
  scanInterval: number; // in seconds
  deviationAlert: number; // in %
  quantumNodeCount: number;
  autoPilotMode: boolean;
  soundAlerts: boolean;
  denseLayout: boolean;
}

export interface VisualTheme {
  isDark: boolean;
  bgPage: string;
  bgCard: string;
  bgCardHover: string;
  borderCard: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  bgInput: string;
  borderInput: string;
  shadowCard: string;
}

interface ThemeSettingsContextType {
  settings: AppSettings;
  colors: ThemeColors;
  theme: VisualTheme;
  updateSettings: (newSettings: Partial<AppSettings>) => void;
  resetSettings: () => void;
}

const colorMap: Record<AccentColor, ThemeColors> = {
  cyan: {
    primary: '#06b6d4',
    secondary: '#3b82f6',
    glow: 'rgba(6, 182, 212, 0.3)',
    text: 'text-cyan-400',
    textHover: 'hover:text-cyan-400',
    bg: 'bg-cyan-500',
    bgHover: 'hover:bg-cyan-400',
    bgLight: 'bg-cyan-500/10',
    border: 'border-cyan-500/30',
    borderHover: 'hover:border-cyan-500/20',
    gradient: 'from-cyan-500 to-blue-600',
    badge: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400',
    ring: 'focus:ring-cyan-500/30',
  },
  purple: {
    primary: '#a855f7',
    secondary: '#6366f1',
    glow: 'rgba(168, 85, 247, 0.3)',
    text: 'text-purple-400',
    textHover: 'hover:text-purple-400',
    bg: 'bg-purple-500',
    bgHover: 'hover:bg-purple-400',
    bgLight: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    borderHover: 'hover:border-purple-500/20',
    gradient: 'from-purple-500 to-indigo-600',
    badge: 'bg-purple-500/10 border-purple-500/20 text-purple-400',
    ring: 'focus:ring-purple-500/30',
  },
  emerald: {
    primary: '#10b981',
    secondary: '#06b6d4',
    glow: 'rgba(16, 185, 129, 0.3)',
    text: 'text-emerald-400',
    textHover: 'hover:text-emerald-400',
    bg: 'bg-emerald-500',
    bgHover: 'hover:bg-emerald-400',
    bgLight: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    borderHover: 'hover:border-emerald-500/20',
    gradient: 'from-emerald-500 to-teal-600',
    badge: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    ring: 'focus:ring-emerald-500/30',
  },
  blue: {
    primary: '#3b82f6',
    secondary: '#06b6d4',
    glow: 'rgba(59, 130, 246, 0.3)',
    text: 'text-blue-400',
    textHover: 'hover:text-blue-400',
    bg: 'bg-blue-500',
    bgHover: 'hover:bg-blue-400',
    bgLight: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    borderHover: 'hover:border-blue-500/20',
    gradient: 'from-blue-500 to-cyan-600',
    badge: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
    ring: 'focus:ring-blue-500/30',
  },
  pink: {
    primary: '#ec4899',
    secondary: '#f43f5e',
    glow: 'rgba(236, 72, 153, 0.3)',
    text: 'text-pink-400',
    textHover: 'hover:text-pink-400',
    bg: 'bg-pink-500',
    bgHover: 'hover:bg-pink-400',
    bgLight: 'bg-pink-500/10',
    border: 'border-pink-500/30',
    borderHover: 'hover:border-pink-500/20',
    gradient: 'from-pink-500 to-rose-600',
    badge: 'bg-pink-500/10 border-pink-500/20 text-pink-400',
    ring: 'focus:ring-pink-500/30',
  },
  amber: {
    primary: '#f59e0b',
    secondary: '#d97706',
    glow: 'rgba(245, 158, 11, 0.3)',
    text: 'text-amber-400',
    textHover: 'hover:text-amber-400',
    bg: 'bg-amber-500',
    bgHover: 'hover:bg-amber-400',
    bgLight: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    borderHover: 'hover:border-amber-500/20',
    gradient: 'from-amber-500 to-orange-600',
    badge: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
    ring: 'focus:ring-amber-500/30',
  }
};

const defaultSettings: AppSettings = {
  accentColor: 'cyan',
  themeMode: 'dark',
  scanInterval: 2.8,
  deviationAlert: 15,
  quantumNodeCount: 3,
  autoPilotMode: false,
  soundAlerts: true,
  denseLayout: false,
};

const ThemeSettingsContext = createContext<ThemeSettingsContextType | undefined>(undefined);

export const ThemeSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AppSettings>(() => {
    const saved = localStorage.getItem('dealagent_settings');
    if (saved) {
      try {
        return { ...defaultSettings, ...JSON.parse(saved) };
      } catch (e) {
        console.error("Error reading saved settings", e);
      }
    }
    return defaultSettings;
  });

  const colors = colorMap[settings.accentColor] || colorMap.cyan;

  const theme = useMemo<VisualTheme>(() => {
    const isDark = settings.themeMode === 'dark';
    return {
      isDark,
      bgPage: isDark ? 'bg-[#030303]' : 'bg-[#f8fafc]',
      bgCard: isDark ? 'bg-[#07070a]/90' : 'bg-white',
      bgCardHover: isDark ? 'hover:border-white/10' : 'hover:border-slate-200 shadow-md',
      borderCard: isDark ? 'border-white/[0.04]' : 'border-slate-200/80',
      textPrimary: isDark ? 'text-white' : 'text-slate-950',
      textSecondary: isDark ? 'text-slate-400' : 'text-slate-600',
      textMuted: isDark ? 'text-slate-600' : 'text-slate-400',
      bgInput: isDark ? 'bg-[#010102]' : 'bg-slate-50',
      borderInput: isDark ? 'border-white/5' : 'border-slate-200',
      shadowCard: isDark ? 'shadow-none' : 'shadow-[0_10px_35px_-5px_rgba(15,23,42,0.03)]',
    };
  }, [settings.themeMode]);

  useEffect(() => {
    localStorage.setItem('dealagent_settings', JSON.stringify(settings));
    
    const root = document.documentElement;
    root.style.setProperty('--color-cyan-primary', colors.primary);
    root.style.setProperty('--color-blue-secondary', colors.secondary);
    root.style.setProperty('--glow-color', colors.glow);
    
    // Toggle light-theme helper class on html root
    if (settings.themeMode === 'light') {
      root.classList.add('light-theme');
      root.style.colorScheme = 'light';
    } else {
      root.classList.remove('light-theme');
      root.style.colorScheme = 'dark';
    }

    root.classList.add('theme-transitioning');
    const timer = setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 300);
    return () => clearTimeout(timer);
  }, [settings, colors]);

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
  };

  return (
    <ThemeSettingsContext.Provider value={{ settings, colors, theme, updateSettings, resetSettings }}>
      {children}
    </ThemeSettingsContext.Provider>
  );
};

export const useThemeSettings = () => {
  const context = useContext(ThemeSettingsContext);
  if (!context) {
    throw new Error('useThemeSettings must be used within a ThemeSettingsProvider');
  }
  return context;
};
