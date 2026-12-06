import {useMemo} from 'react';
import {useColorScheme} from 'react-native';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  border: string;
  primary: string;
  primaryMuted: string;
  danger: string;
  warningBg: string;
  warningText: string;
  success: string;
  chip: string;
  chipActive: string;
  chipText: string;
  chipTextActive: string;
  overlay: string;
};

// plain light/dark palette — nothing fancy
const light: ThemeColors = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceAlt: '#E5E5EA',
  text: '#000000',
  textSecondary: '#666666',
  border: '#C6C6C8',
  primary: '#007AFF',
  primaryMuted: '#E5F1FF',
  danger: '#FF3B30',
  warningBg: '#FFF3CD',
  warningText: '#856404',
  success: '#34C759',
  chip: '#EEEEEE',
  chipActive: '#007AFF',
  chipText: '#333333',
  chipTextActive: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.4)',
};

const dark: ThemeColors = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceAlt: '#2C2C2E',
  text: '#FFFFFF',
  textSecondary: '#AEAEB2',
  border: '#3A3A3C',
  primary: '#0A84FF',
  primaryMuted: '#1C3A5F',
  danger: '#FF453A',
  warningBg: '#3A3000',
  warningText: '#FFD60A',
  success: '#30D158',
  chip: '#2C2C2E',
  chipActive: '#0A84FF',
  chipText: '#EEEEEE',
  chipTextActive: '#FFFFFF',
  overlay: 'rgba(0,0,0,0.6)',
};

export function useThemeColors(): ThemeColors {
  const scheme = useColorScheme();
  return useMemo(() => (scheme === 'dark' ? dark : light), [scheme]);
}
