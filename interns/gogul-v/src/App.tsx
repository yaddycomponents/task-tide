import { useEffect, useState } from 'react'
import { Button, Stack, Text, Title } from '@mantine/core'
import { AppLayout } from './components/layout/AppLayout'
import { PageHeader } from './components/layout/PageHeader'
import { Sidebar } from './components/layout/Sidebar'
import type { NavigationItemId } from './components/layout/NavigationMenu'
import { BaseCard } from './components/common/BaseCard'
import { EmptyState } from './components/common/EmptyState'
import { LoadingState } from './components/common/LoadingState'
import { ErrorState } from './components/common/ErrorState'
import { ConfirmDialog } from './components/common/ConfirmDialog'
import { ThemeToggle } from './components/common/ThemeToggle'
import { LoadMoreButton } from './components/common/LoadMoreButton'
import styles from './App.module.css'

function App() {
  const [activeItem, setActiveItem] = useState<NavigationItemId>('dashboard')
  const [searchQuery, setSearchQuery] = useState('')
  const [retries, setRetries] = useState(0)
  const [opened, setOpened] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [confirmations, setConfirmations] = useState(0)
  const [cancellations, setCancellations] = useState(0)
  const [loadingMore, setLoadingMore] = useState(false)
  const [pages, setPages] = useState(1)

  // Temporary preview delays, cleaned up on unmount. No network or data mutations.
  useEffect(() => {
    if (!confirming) return
    const timer = window.setTimeout(() => {
      setConfirming(false)
      setOpened(false)
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [confirming])

  useEffect(() => {
    if (!loadingMore) return
    const timer = window.setTimeout(() => {
      setPages((value) => value + 1)
      setLoadingMore(false)
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [loadingMore])

  return (
    <AppLayout sidebar={
      <Sidebar activeItem={activeItem} onNavigationChange={setActiveItem}
        onSearch={setSearchQuery} onLogout={() => undefined}
        user={{ name: 'Gogul V', secondaryText: 'Frontend intern', initials: 'GV' }} />
    }>
      <div className={styles.content}>
        <PageHeader title="Shared components preview"
          description={searchQuery ? `Search preview: ${searchQuery}` : 'Temporary examples with local callback counters and simulated pending states.'}
          actions={<ThemeToggle />} />
        <div className={styles.previewGrid}>
          <BaseCard>
            <EmptyState title="No items yet" description="Choose an action to get started."
              actions={<Button onClick={() => setOpened(true)}>Open confirmation</Button>} />
          </BaseCard>
          <BaseCard>
            <Stack gap="md">
              <Title order={2}>Callback examples</Title>
              <ErrorState message="Example content could not be loaded."
                onRetry={() => setRetries((value) => value + 1)} />
              <Text role="status">Retries: {retries}</Text>
              <Text role="status">Confirmations: {confirmations}; cancellations: {cancellations}</Text>
              <Text role="status">Preview pages: {pages}</Text>
              <LoadMoreButton hasMore={pages < 3} loading={loadingMore}
                onLoadMore={() => setLoadingMore(true)} />
              {pages >= 3 && <Text>All preview pages loaded.</Text>}
            </Stack>
          </BaseCard>
          {(['card', 'list', 'table'] as const).map((variant) => (
            <BaseCard key={variant}>
              <Stack gap="md">
                <Title order={2}>{variant} loading</Title>
                <LoadingState variant={variant} count={3} label={`Loading ${variant} examples`} />
              </Stack>
            </BaseCard>
          ))}
          <BaseCard><EmptyState title="Nothing to display" /></BaseCard>
        </div>
      </div>
      <ConfirmDialog opened={opened} title="Remove preview item?"
        description="This demonstrates confirmation only. No stored data will be deleted."
        destructive loading={confirming}
        onCancel={() => { setCancellations((value) => value + 1); setOpened(false) }}
        onConfirm={() => { setConfirmations((value) => value + 1); setConfirming(true) }} />
    </AppLayout>
  )
}
export default App
