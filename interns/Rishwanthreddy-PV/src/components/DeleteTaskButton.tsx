import { Alert, Button, Group, Modal, Stack, Text, UnstyledButton } from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import type { Task } from '../api/types'
import { useDeleteTask } from '../api/useTasks'
import styles from './DeleteTaskButton.module.css'

const DELETE_HOLD_MS = 1500

type DeleteTaskButtonProps = {
  task: Pick<Task, 'id' | 'title' | 'read_only'>
  compact?: boolean
  onDeleted?: () => void
}

export function DeleteTaskButton({ task, compact, onDeleted }: DeleteTaskButtonProps) {
  const deletion = useDeleteTask(task)
  const [opened, { open, close }] = useDisclosure(false)
  const [holding, setHolding] = useState(false)
  const activeHold = useRef<{ source: number | string; timer: number } | null>(null)
  const instructionsId = useId()

  const resetHold = useCallback(() => {
    if (!activeHold.current) return

    window.clearTimeout(activeHold.current.timer)
    activeHold.current = null
    setHolding(false)
  }, [])

  useEffect(() => {
    if (!opened) return

    window.addEventListener('blur', resetHold)
    return () => {
      window.removeEventListener('blur', resetHold)
      if (activeHold.current) {
        window.clearTimeout(activeHold.current.timer)
        activeHold.current = null
      }
    }
  }, [opened, resetHold])

  if (task.read_only) return null

  function showConfirmation() {
    deletion.reset()
    open()
  }

  function closeConfirmation() {
    if (deletion.isPending) return
    resetHold()
    close()
  }

  function confirmDelete() {
    if (deletion.isPending) return

    deletion.mutate(undefined, {
      onSuccess: () => {
        close()
        onDeleted?.()
      },
    })
  }

  function startHold(source: number | string) {
    if (activeHold.current || deletion.isPending) return

    activeHold.current = {
      source,
      timer: window.setTimeout(() => {
        activeHold.current = null
        setHolding(false)
        confirmDelete()
      }, DELETE_HOLD_MS),
    }
    setHolding(true)
  }

  function resetHoldFrom(source: number | string) {
    if (activeHold.current?.source === source) resetHold()
  }

  return (
    <>
      {compact ? (
        <UnstyledButton
          aria-label={`Delete ${task.title}`}
          className={styles.compact}
          onClick={showConfirmation}
        >
          Delete
        </UnstyledButton>
      ) : (
        <Button variant="light" color="red" onClick={showConfirmation}>Delete task</Button>
      )}
      <Modal
        opened={opened}
        onClose={closeConfirmation}
        title="Delete task?"
        centered
        closeOnEscape={!deletion.isPending}
        closeOnClickOutside={!deletion.isPending}
        withCloseButton={!deletion.isPending}
      >
        <Stack>
          <Text id={instructionsId} size="sm">
            Delete “{task.title}”? Hold for 1.5 seconds to confirm. This action is permanent.
          </Text>
          {deletion.isError && <Alert color="red">{deletion.error.message}</Alert>}
          <Group justify="flex-end">
            <Button data-autofocus variant="default" onClick={closeConfirmation} disabled={deletion.isPending}>
              Cancel
            </Button>
            <Button
              type="button"
              color="red"
              loading={deletion.isPending}
              className={styles.holdButton}
              classNames={{ inner: styles.holdContent }}
              data-holding={holding || undefined}
              aria-describedby={instructionsId}
              onPointerDown={(event) => {
                if (event.isPrimary && event.button === 0) startHold(event.pointerId)
              }}
              onPointerUp={(event) => resetHoldFrom(event.pointerId)}
              onPointerLeave={(event) => resetHoldFrom(event.pointerId)}
              onPointerCancel={(event) => resetHoldFrom(event.pointerId)}
              onPointerMove={(event) => {
                // Touch pointers can stay captured after leaving the button.
                if (activeHold.current?.source !== event.pointerId) return
                const bounds = event.currentTarget.getBoundingClientRect()
                if (event.clientX < bounds.left || event.clientX > bounds.right ||
                    event.clientY < bounds.top || event.clientY > bounds.bottom) {
                  resetHold()
                }
              }}
              onKeyDown={(event) => {
                if (event.key !== ' ' && event.key !== 'Enter') return
                event.preventDefault()
                if (!event.repeat) startHold(event.key)
              }}
              onKeyUp={(event) => {
                if (event.key !== ' ' && event.key !== 'Enter') return
                event.preventDefault()
                resetHoldFrom(event.key)
              }}
              onBlur={resetHold}
            >
              Hold to delete
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  )
}
