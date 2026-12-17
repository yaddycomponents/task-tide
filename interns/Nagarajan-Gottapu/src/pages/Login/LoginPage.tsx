import { useState, type FormEvent } from 'react';
import { Button, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { Navigate, useNavigate } from 'react-router';
import { AppCard } from '../../components/AppCard';
import { useAuthStore } from '../../store/authStore';
import styles from './LoginPage.module.css';

const GOREST_CHECK_URL = 'https://gorest.co.in/public/v3/users?page[size]=1';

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
      setError('Please enter your GoREST API token.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(GOREST_CHECK_URL, {
        headers: {
          Authorization: `Bearer ${trimmed}`,
        },
      });

      if (response.status === 401 || response.status === 403) {
        setError('Invalid token or missing permissions. Check your GoREST token and try again.');
        return;
      }

      if (!response.ok) {
        setError(`Could not verify token (HTTP ${response.status}). Please try again.`);
        return;
      }

      setToken(trimmed);
      navigate('/tasks', { replace: true });
    } catch {
      setError('Network error while checking token. Please check your connection.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={styles.wrapper}>
      <AppCard className={styles.card}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <div>
              <Title order={2}>Sign in to TaskTide</Title>
              <Text size="sm" c="dimmed" mt={4}>
                Paste your GoREST v3 personal access token. It is kept only for this browser session.
              </Text>
            </div>

            <PasswordInput
              label="GoREST Access Token"
              placeholder="Paste your Bearer token"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (error) setError(null);
              }}
              error={error}
              disabled={isSubmitting}
            />

            <Button type="submit" loading={isSubmitting} fullWidth>
              Sign in
            </Button>
          </Stack>
        </form>
      </AppCard>
    </main>
  );
}
