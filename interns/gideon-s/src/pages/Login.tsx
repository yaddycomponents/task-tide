// Lets a user check and save a GoREST token for this browser session.
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Anchor,
  Button,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { Navigate, useNavigate } from 'react-router'
import { verifyToken } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { LockIcon, Logomark } from '../components/Icons'
import classes from './Login.module.css'

export function Login() {
  const [tokenInput, setTokenInput] = useState('')
  const [error, setError] = useState('')
  const [isChecking, setIsChecking] = useState(false)
  const savedToken = useAuthStore((state) => state.token)
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isChecking) return
    const token = tokenInput.trim()

    if (!token) {
      setError('Enter your GoREST token.')
      return
    }

    setError('')
    setIsChecking(true)

    try {
      await verifyToken(token)
      login(token)
      navigate('/tasks', { replace: true })
    } catch (caughtError) {
      if (caughtError instanceof Error) {
        setError(caughtError.message)
      } else {
        setError('Could not check the token. Please try again.')
      }
    } finally {
      setIsChecking(false)
    }
  }

  if (savedToken) {
    return <Navigate to="/tasks" replace />
  }

  return (
    <main className={classes.page}>
      <div className={classes.content}>
        <Group justify="center" gap={10} className={classes.brand}>
          <Logomark className={classes.logo} />
          <Text fw={600}>TaskTide</Text>
        </Group>
        <Paper withBorder shadow="xs" radius="lg" className={classes.panel}>
          <form onSubmit={handleSubmit} noValidate>
            <Stack gap="md">
              <div className={classes.heading}>
                <Title order={1}>Welcome to TaskTide</Title>
                <Text size="sm" c="dimmed" mt={6}>
                  Sign in to keep your tasks moving.
                </Text>
              </div>
              <PasswordInput
                label="GoREST token"
                name="gorest-token"
                autoComplete="off"
                placeholder="Enter your access token"
                required
                value={tokenInput}
                onChange={(event) => {
                  setTokenInput(event.currentTarget.value)
                  setError('')
                }}
                error={error}
                onBlur={() => {
                  if (!tokenInput.trim()) setError('Enter your GoREST token.')
                }}
              />
              <Button type="submit" loading={isChecking}>
                Log in
              </Button>
              <Text size="xs" c="dimmed" ta="center">
                Need a token?{' '}
                <Anchor
                  href="https://gorest.co.in/consumer/login"
                  target="_blank"
                  rel="noreferrer"
                  size="xs"
                >
                  Get one from GoREST
                </Anchor>
              </Text>
            </Stack>
          </form>
        </Paper>
        <Group justify="center" gap={6} className={classes.sessionNote}>
          <LockIcon size={14} />
          <Text size="xs">Your token stays in this browser session.</Text>
        </Group>
      </div>
    </main>
  )
}
