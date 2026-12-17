import { Button, Container, PasswordInput, Stack, Title } from '@mantine/core'
import { useMutation } from '@tanstack/react-query'
import { useRef, type FormEvent } from 'react'
import { Navigate } from 'react-router'
import { verifyToken } from '../api/auth'
import { ContentPanel } from '../components/ContentPanel'
import { useSessionStore } from '../store/session'

export function LoginPage() {
  const tokenInput = useRef<HTMLInputElement>(null)
  const hasSession = useSessionStore((state) => state.token !== null)
  const setToken = useSessionStore((state) => state.setToken)

  const login = useMutation({
    networkMode: 'always',
    mutationFn: async () => {
      const token = tokenInput.current?.value.trim() ?? ''

      await verifyToken(token)
      setToken(token)
    },
  })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!login.isPending) {
      login.mutate()
    }
  }

  if (hasSession) {
    return <Navigate to="/tasks" replace />
  }

  return (
    <Container component="main" size="28rem" py="xl">
      <ContentPanel p="xl">
        <form onSubmit={handleSubmit}>
          <Stack>
            <Title order={1}>Log in to TaskTide</Title>
            <PasswordInput
              ref={tokenInput}
              name="token"
              label="GoREST access token"
              autoComplete="off"
              required
              readOnly={login.isPending}
              error={login.error?.message}
              onChange={() => {
                if (login.isError) login.reset()
              }}
            />
            <Button type="submit" loading={login.isPending}>
              Log in
            </Button>
          </Stack>
        </form>
      </ContentPanel>
    </Container>
  )
}
