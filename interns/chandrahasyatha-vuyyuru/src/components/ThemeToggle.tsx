import { ActionIcon, Tooltip } from '@mantine/core';
import { IconMoon, IconSun } from '@tabler/icons-react';
import { useThemeMode } from '../themeMode';

export function ThemeToggle() {
  const { mode, toggleMode } = useThemeMode();
  const nextMode = mode === 'light' ? 'dark' : 'light';

  return (
    <Tooltip label={`Switch to ${nextMode} mode`}>
      <ActionIcon
        type="button"
        variant="default"
        onClick={toggleMode}
        aria-label={`Switch to ${nextMode} mode`}
      >
        {mode === 'light' ? <IconMoon size={16} /> : <IconSun size={16} />}
      </ActionIcon>
    </Tooltip>
  );
}
