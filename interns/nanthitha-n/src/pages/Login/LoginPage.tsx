import { type FormEvent, useState } from 'react';
import { Button, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { Navigate, useNavigate } from 'react-router';
import { useAuthStore } from '../../store';
import classes from './LoginPage.module.css';

export function LoginPage() {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);

  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (token) {
    return <Navigate to="/tasks" replace />;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = tokenInput.trim();

    if (!trimmed) {
      setError('Please paste your GoREST personal access token.');
      return;
    }

    setToken(trimmed);
    navigate('/tasks', { replace: true });
  }

  return (
    <main className={classes.wrapper}>
      <Paper withBorder shadow="sm" p="xl" radius="md" className={classes.card}>
        <div className={classes.brandRow}>
          <div className={classes.logoMark} aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M3 9c3-3 6 3 9 0s6 3 9 0" />
              <path d="M3 15c3-3 6 3 9 0s6 3 9 0" />
            </svg>
          </div>
          <Text fw={700} size="lg">
            TaskTide
          </Text>
        </div>

        <Title order={1} size="h3">
          Sign in
        </Title>
        <Text c="dimmed" size="sm" mt={4} mb="lg">
          Enter your GoREST API token. It stays only in this browser tab session.
        </Text>

        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <PasswordInput
              label="GoREST Access Token"
              placeholder="Paste your token"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (error) setError(null);
              }}
              error={error}
              withAsterisk
              autoComplete="off"
            />
            <Button type="submit" fullWidth>
              Continue to Tasks
            </Button>
          </Stack>
        </form>
      </Paper>
    </main>
  );
}
