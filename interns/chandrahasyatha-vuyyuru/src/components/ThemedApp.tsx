import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { BrowserRouter } from 'react-router';
import App from '../App';
import { theme } from '../theme';
import { useThemeMode } from '../themeMode';

export function ThemedApp() {
  const { mode } = useThemeMode();
  return (
    <MantineProvider theme={theme} forceColorScheme={mode}>
      <Notifications />
      <BrowserRouter><App /></BrowserRouter>
    </MantineProvider>
  );
}
