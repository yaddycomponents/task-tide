import { Button, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useMutation } from '@tanstack/react-query'
import { type FormEvent, useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { getErrorMessage } from '../../api/client.ts'
import { validateToken } from '../../api/tasks.ts'
import { useAuthStore } from '../../store/authStore.ts'
import styles from './LoginPage.module.css'

type RedirectState = {
  from?: {
    pathname: string
    search: string
  }
}

function isRedirectState(value: unknown): value is RedirectState {
  if (typeof value !== 'object' || value === null || !('from' in value)) {
    return false
  }

  const from = value.from
  return (
    typeof from === 'object' &&
    from !== null &&
    'pathname' in from &&
    'search' in from &&
    typeof from.pathname === 'string' &&
    typeof from.search === 'string'
  )
}

export function LoginPage() {
  const [tokenInput, setTokenInput] = useState('')
  const [inputError, setInputError] = useState<string | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const setToken = useAuthStore((state) => state.setToken)
  const token = useAuthStore((state) => state.token)
  const validateTokenMutation = useMutation({ mutationFn: validateToken })

  const destination = isRedirectState(location.state)
    ? `${location.state.from?.pathname ?? '/tasks'}${location.state.from?.search ?? ''}`
    : '/tasks'

  useEffect(() => {
    if (token) {
      navigate('/tasks', { replace: true })
    }
  }, [token, navigate])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextToken = tokenInput.trim()

    if (!nextToken) {
      setInputError('Enter your GoREST API token to continue.')
      return
    }

    setInputError(null)
    validateTokenMutation.mutate(nextToken, {
      onError: (error) => {
        setInputError(getErrorMessage(error))
      },
      onSuccess: () => {
        setToken(nextToken)
        notifications.show({
          color: 'teal',
          message: 'Your token was validated for this browser session.',
          title: 'Signed in',
        })
        navigate(destination, { replace: true })
      },
    })
  }

  return (
    <main className={styles.page}>
      <Paper className={styles.card} p="xl" radius="lg" withBorder>
        <Stack gap="lg">
          <span aria-hidden="true" className={styles.brandMark}>
            ≋
          </span>
          <div>
            <Title order={1}>Welcome to TaskTide</Title>
            <Text c="dimmed" mt="xs" size="sm">
              Enter a GoREST API token. It is validated with GoREST and kept only for this
              browser session.
            </Text>
          </div>

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <PasswordInput
                autoComplete="off"
                description="Your token is never stored in a project file or sent anywhere except GoREST."
                error={inputError}
                label="GoREST API token"
                onChange={(event) => setTokenInput(event.currentTarget.value)}
                placeholder="Paste your token"
                required
                value={tokenInput}
              />
              <Button loading={validateTokenMutation.isPending} type="submit">
                Validate and continue
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </main>
  )
}
