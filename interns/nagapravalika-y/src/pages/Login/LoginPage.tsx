import {
  Button,
  Center,
  PasswordInput,
  Stack,
  Text,
  Title,
} from '@mantine/core';
import { type FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ApiError, validateGoRestToken } from '../../api';
import { SurfaceCard } from '../../components';
import { useAuthStore } from '../../store';
import styles from './LoginPage.module.css';

interface LocationState {
  from?: {
    pathname: string;
    search?: string;
  };
}

export function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);
  const navigate = useNavigate();
  const location = useLocation();

  const [tokenInput, setTokenInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const state = location.state as LocationState | null;
  const redirectTo = state?.from
    ? `${state.from.pathname}${state.from.search ?? ''}`
    : '/tasks';

  if (token) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = tokenInput.trim();

    if (!trimmed) {
      setError('Please enter your GoREST token.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await validateGoRestToken(trimmed);
      setToken(trimmed);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Something went wrong while verifying your token.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Center className={styles.wrapper} px="md">
      <SurfaceCard className={styles.card}>
        <form onSubmit={handleSubmit} noValidate>
          <Stack gap="md">
            <Stack gap="xs">
              <Text size="xs" fw={600} c="tide.6">
                TASKTIDE
              </Text>
              <Title order={1} size="h3">
                Sign in with GoREST
              </Title>
              <Text size="sm" c="dimmed">
                Paste your GoREST v3 personal access token. It stays only in this
                browser session.
              </Text>
            </Stack>

            <PasswordInput
              label="GoREST access token"
              placeholder="Paste your token"
              value={tokenInput}
              onChange={(event) => {
                setTokenInput(event.currentTarget.value);
                if (error) setError(null);
              }}
              error={error}
              disabled={isSubmitting}
              autoComplete="off"
              required
            />

            <Button
              type="submit"
              color="tide"
              fullWidth
              loading={isSubmitting}
            >
              Sign in
            </Button>
          </Stack>
        </form>
      </SurfaceCard>
    </Center>
  );
}

export default LoginPage;
