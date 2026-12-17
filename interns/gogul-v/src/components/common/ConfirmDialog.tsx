import { Button, Group, Modal, Text } from '@mantine/core'
import { useId } from 'react'
import styles from './ConfirmDialog.module.css'
import buttons from './Controls.module.css'

export interface ConfirmDialogProps {
  opened: boolean
  title: string
  description: string
  onConfirm: () => void
  onCancel: () => void
  loading: boolean
  destructive?: boolean
  confirmLabel?: string
}

export function ConfirmDialog({
  opened, title, description, onConfirm, onCancel, loading,
  destructive = false, confirmLabel = 'Confirm',
}: ConfirmDialogProps) {
  const descriptionId = useId()
  const cancel = () => { if (!loading) onCancel() }
  return (
    <Modal
      opened={opened}
      onClose={cancel}
      title={title}
      aria-describedby={descriptionId}
      closeOnEscape={!loading}
      closeOnClickOutside={!loading}
      withCloseButton={!loading}
      closeButtonProps={{ 'aria-label': 'Close confirmation' }}
      classNames={{ content: styles.content, header: styles.header, title: styles.title }}
      centered
      returnFocus
    >
      <div aria-busy={loading} className={styles.body}>
        <Text id={descriptionId}>{description}</Text>
        <Group justify="flex-end">
          <Button data-autofocus variant="default" className={buttons.button}
            disabled={loading} onClick={cancel}>Cancel</Button>
          <Button
            className={`${buttons.button} ${destructive ? buttons.destructive : ''}`}
            loading={loading} disabled={loading}
            onClick={() => { if (!loading) onConfirm() }}
          >{confirmLabel}</Button>
        </Group>
      </div>
    </Modal>
  )
}
