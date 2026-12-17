import { useState, type FormEvent } from 'react';
import { Alert, Button, Center, Paper, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { AlertCircle, Waves } from 'lucide-react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError, verifyToken } from '../../api';
import { useAuthStore } from '../../store';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const navigate = useNavigate();
  const existingToken = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);

  const [tokenInput, setTokenInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (existingToken) {
    return <Navigate to="/tasks" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!tokenInput.trim()) {
      setErrorMessage('Please paste your GoREST token.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyToken(tokenInput);
      setToken(tokenInput);
      navigate('/tasks', { replace: true });
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage('Could not connect to GoREST. Please check your network and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Center mih="100dvh" p="md" bg="gray.0">
      <Paper withBorder radius="md" p="xl" shadow="xs" className={styles.card}>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <div className={styles.logoRow}>
              <div className={styles.logoMark} aria-hidden="true">
                <Waves size={18} />
              </div>
              <Text size="lg" fw={700}>
                TaskTide
              </Text>
            </div>

            <Stack gap={4}>
              <Title order={1} size="h3">
                Sign in with GoREST
              </Title>
              <Text size="sm" c="dimmed">
                Paste your personal access token from gorest.co.in. It stays in this browser tab
                session only.
              </Text>
            </Stack>

            {errorMessage ? (
              <Alert color="red" variant="light" icon={<AlertCircle size={16} />}>
                {errorMessage}
              </Alert>
            ) : null}

            <PasswordInput
              label="GoREST access token"
              placeholder="Paste your token here"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              autoComplete="off"
              required
              disabled={isSubmitting}
            />

            <Button type="submit" fullWidth loading={isSubmitting}>
              Sign in
            </Button>
          </Stack>
        </form>
      </Paper>
    </Center>
  );
}