import { ActionIcon, useMantineColorScheme } from '@mantine/core'
import { useState } from 'react'
import styles from './ThemeToggle.module.css'

export function ThemeToggle() {
  const { colorScheme, setColorScheme } = useMantineColorScheme()
  const nextScheme = colorScheme === 'dark' ? 'light' : 'dark'
  const [animationId, setAnimationId] = useState(0)

  return (
    <ActionIcon
      aria-label={`Switch to ${nextScheme} mode`}
      color="gray"
      variant="subtle"
      onClick={() => {
        setColorScheme(nextScheme)
        setAnimationId((id) => id + 1)
      }}
    >
      <svg key={animationId} className={animationId > 0 ? styles.squash : undefined} aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
        {nextScheme === 'light' ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
          </>
        ) : (
          <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5a9 9 0 1 0 12 12Z" />
        )}
      </svg>
    </ActionIcon>
  )
}
