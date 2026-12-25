import { useApp } from '../context/AppContext';
import { THEMES, ThemeConfig } from './themes';
import { ColorTheme } from '../types';

/** Current colour theme config + a setter. */
export function useColorTheme(): {
  theme: ThemeConfig;
  setTheme: (id: ColorTheme) => void;
} {
  const { settings, updateSettings } = useApp();
  return {
    theme: THEMES[settings.colorTheme] ?? THEMES.nature,
    setTheme: (id) => updateSettings({ colorTheme: id }),
  };
}
