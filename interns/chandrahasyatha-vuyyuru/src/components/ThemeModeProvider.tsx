import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ThemeModeContext, type ThemeMode } from '../themeMode';

export function ThemeModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() =>
    window.localStorage.getItem('tasktide-theme') === 'dark' ? 'dark' : 'light'
  );

  useEffect(() => window.localStorage.setItem('tasktide-theme', mode), [mode]);
  const value = useMemo(
    () => ({ mode, toggleMode: () => setMode((current) => current === 'light' ? 'dark' : 'light') }),
    [mode]
  );

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}
