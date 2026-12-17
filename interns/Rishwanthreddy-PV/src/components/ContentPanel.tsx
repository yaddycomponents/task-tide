import { Card, type CardProps } from '@mantine/core'
import type { ReactNode } from 'react'

export function ContentPanel({ children, p = 0 }: { children: ReactNode; p?: CardProps['p'] }) {
  return <Card withBorder radius="panel" p={p}>{children}</Card>
}
