import { Button, useComputedColorScheme, useMantineColorScheme } from '@mantine/core'
import styles from './Controls.module.css'

export interface ThemeToggleProps {
  disabled?: boolean
}

export function ThemeToggle({ disabled = false }: ThemeToggleProps) {
  const scheme = useComputedColorScheme('light')
  const { setColorScheme } = useMantineColorScheme()
  const nextScheme = scheme === 'dark' ? 'light' : 'dark'
  return (
    <Button variant="default" className={styles.button} disabled={disabled}
      onClick={() => setColorScheme(nextScheme)}>
      Switch to {nextScheme} mode
    </Button>
  )
}
