import { useState, type FormEvent } from 'react';
import { Button, Center, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { Navigate, useNavigate } from 'react-router';
import { verifyToken } from '../../api';
import { useAuthStore } from '../../store';
import { ThemeToggle } from '../../components/ThemeToggle';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);
  const navigate = useNavigate();

  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (token) {
    return <Navigate to="/tasks" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = tokenInput.trim();

    if (!trimmed) {
      setError('Please enter your GoREST access token.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await verifyToken(trimmed);
      setToken(trimmed);
      navigate('/tasks', { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to verify token. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Center mih="100dvh" p="md" className={styles.page}>
      <div className={styles.themeToggle}><ThemeToggle /></div>
      <Paper withBorder shadow="xs" radius="md" p="xl" w="100%" maw={420}>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <Stack gap={4}>
              <Title order={1} fz="1.5rem" lh="2rem" fw={600}>
                Sign in to TaskTide
              </Title>
              <Text size="sm" c="dimmed">
                Paste your GoREST v3 personal access token. It stays only for this browser session.
              </Text>
            </Stack>

            <PasswordInput
              label="GoREST access token"
              placeholder="Paste your token here"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (error) setError(null);
              }}
              error={error}
              disabled={isSubmitting}
              autoFocus
            />

            <Button type="submit" loading={isSubmitting} fullWidth>
              Sign in
            </Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  );
}
