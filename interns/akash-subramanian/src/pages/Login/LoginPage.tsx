import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import {
  Alert,
  Box,
  Button,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { AlertCircle, Waves } from 'lucide-react';
import { verifyToken } from '../../api';
import { SurfaceCard } from '../../components';
import { useAuthStore } from '../../store';
import styles from './LoginPage.module.css';

export function LoginPage() {
  const navigate = useNavigate();
  const existingToken = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);

  const [tokenInput, setTokenInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (existingToken) {
    return <Navigate to="/tasks" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = tokenInput.trim();

    if (!trimmed) {
      setErrorMessage('Please paste your GoREST v3 token.');
      return;
    }

    setErrorMessage(null);
    setIsVerifying(true);

    try {
      await verifyToken(trimmed);
      setToken(trimmed);
      navigate('/tasks', { replace: true });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to verify your GoREST token.';
      setErrorMessage(message);
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <main className={styles.wrapper}>
      <SurfaceCard className={styles.card}>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <div className={styles.brandRow}>
              <Box className={styles.logoMark} aria-hidden="true">
                <Waves size={18} />
              </Box>
              <Title order={1} size="h3">
                TaskTide
              </Title>
            </div>

            <Text size="sm" c="dimmed">
              Paste your GoREST v3 access token to start a session. It stays in
              your browser session only.
            </Text>

            {errorMessage && (
              <Alert
                color="red"
                variant="light"
                icon={<AlertCircle size={16} />}
                role="alert"
              >
                {errorMessage}
              </Alert>
            )}

            <PasswordInput
              label="GoREST API token"
              placeholder="Paste your token"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              disabled={isVerifying}
              required
              autoComplete="off"
            />

            <Button type="submit" loading={isVerifying} fullWidth>
              Sign in
            </Button>
          </Stack>
        </form>
      </SurfaceCard>
    </main>
  );
}
