// Add an assignee without discarding the task draft behind this dialog.
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Alert,
  Button,
  Group,
  Modal,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { ApiError } from '../../api/client'
import type { User } from '../../api/types'
import { useCreateUser } from '../../api/useCreateUser'

type Props = {
  onClose: () => void
  onCreated: (user: User) => void
}

export function AddPersonDialog({ onClose, onCreated }: Props) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const createUser = useCreateUser()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (createUser.isPending) return

    const nextErrors: Record<string, string> = {}
    if (!name.trim()) nextErrors.name = 'Enter a name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Enter a valid email address.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    createUser.mutate(
      { name: name.trim(), email: email.trim(), status: 'active' },
      {
        onSuccess: (user) => {
          notifications.show({ message: 'Person added' })
          onCreated(user)
          onClose()
        },
        onError: (error) => {
          const serverErrors: Record<string, string> = {}
          if (error instanceof ApiError && error.status === 422) {
            for (const field of error.errors) {
              const fieldName = field.pointer.split('/').pop() || 'form'
              serverErrors[fieldName] = field.detail
            }
          }
          if (!Object.keys(serverErrors).length) {
            serverErrors.form =
              error instanceof ApiError && error.status === 403
                ? 'Your GoREST token needs users:write permission to add a person.'
                : error.message
          }
          setErrors(serverErrors)
        },
      },
    )
  }

  return (
    <Modal
      opened
      onClose={onClose}
      title="Add person"
      centered
      closeOnClickOutside={!createUser.isPending}
      closeOnEscape={!createUser.isPending}
      withCloseButton={!createUser.isPending}
    >
      <form onSubmit={handleSubmit} noValidate>
        <Stack gap="md">
          <Text size="sm" c="dimmed">
            Add someone to your assignee list. They will be selected for this
            task.
          </Text>
          {errors.form && <Alert color="red">{errors.form}</Alert>}
          <TextInput
            label="Name"
            required
            autoFocus
            value={name}
            error={errors.name}
            onChange={(event) => {
              setName(event.currentTarget.value)
              setErrors((previous) => ({ ...previous, name: '' }))
            }}
          />
          <TextInput
            label="Email"
            type="email"
            required
            value={email}
            error={errors.email}
            onChange={(event) => {
              setEmail(event.currentTarget.value)
              setErrors((previous) => ({ ...previous, email: '' }))
            }}
          />
          <Group justify="flex-end">
            <Button
              variant="default"
              onClick={onClose}
              disabled={createUser.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" loading={createUser.isPending}>
              Add person
            </Button>
          </Group>
        </Stack>
      </form>
    </Modal>
  )
}
