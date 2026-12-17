import { Badge } from '@mantine/core'

export function ReadOnlyBadge({ label = 'Sample' }: { label?: string }) {
  return (
    <Badge
      variant="light"
      color="gray"
      tt="none"
      leftSection={
        <svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="3.5" y="7" width="9" height="6" rx="1" />
          <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
        </svg>
      }
    >
      {label}
    </Badge>
  )
}
