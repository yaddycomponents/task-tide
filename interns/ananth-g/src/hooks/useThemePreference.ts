import { useEffect, useState } from 'react';
import { useMantineColorScheme } from '@mantine/core';

const THEME_KEY = 'tasktide_color_scheme';
type ColorScheme = 'light' | 'dark';

export function useThemePreference() {
  const { setColorScheme } = useMantineColorScheme();
  const [scheme, setScheme] = useState<ColorScheme>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  useEffect(() => {
    setColorScheme(scheme);
    localStorage.setItem(THEME_KEY, scheme);
  }, [scheme, setColorScheme]);

  const toggleScheme = () => {
    setScheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return { scheme, toggleScheme };
}
