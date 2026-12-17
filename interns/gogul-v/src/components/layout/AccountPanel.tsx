import { ActionIcon, Avatar, Text } from '@mantine/core'
import styles from './AccountPanel.module.css'

export interface AccountPanelUser {
  name: string
  secondaryText: string
  initials: string
}

export interface AccountPanelProps {
  user: AccountPanelUser
  onLogout: () => void
}

function LogoutIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="20" viewBox="0 0 20 20" width="20">
      <path d="M8 3.25H4.5c-.7 0-1.25.55-1.25 1.25v11c0 .7.55 1.25 1.25 1.25H8" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
      <path d="m10.5 6.5 3.5 3.5-3.5 3.5M7 10h7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
    </svg>
  )
}

export function AccountPanel({ onLogout, user }: AccountPanelProps) {
  return (
    <section aria-label="Account" className={styles.root}>
      <div className={styles.user}>
        <Avatar
          aria-label={`${user.name} avatar`}
          className={styles.avatar}
          radius="xl"
          size={40}
        >
          {user.initials}
        </Avatar>
        <div className={styles.copy}>
          <Text className={styles.name} component="p">
            {user.name}
          </Text>
          <Text className={styles.secondaryText} component="p">
            {user.secondaryText}
          </Text>
        </div>
      </div>
      <ActionIcon
        aria-label="Log out"
        className={styles.logout}
        onClick={onLogout}
        type="button"
        variant="subtle"
      >
        <LogoutIcon />
      </ActionIcon>
    </section>
  )
}
