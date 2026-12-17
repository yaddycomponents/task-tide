import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Alert, Button, Group, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { IconAlertCircle } from '@tabler/icons-react';
import { AuthVerificationError, verifyToken } from '../../api';
import { SurfaceCard } from '../../components';
import { useAuthStore } from '../../store';
import styles from './LoginPage.module.css';

interface LocationState {
  from?: {
    pathname?: string;
    search?: string;
  };
}

export function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);
  const navigate = useNavigate();
  const location = useLocation();

  const [tokenInput, setTokenInput] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const state = location.state as LocationState | null;
  const fromPath = state?.from?.pathname
    ? `${state.from.pathname}${state.from.search ?? ''}`
    : '/tasks';
  const redirectTo = fromPath === '/login' ? '/tasks' : fromPath;

  if (token) {
    return <Navigate to={redirectTo} replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = tokenInput.trim();

    if (!trimmed) {
      setFieldError('Enter your GoREST access token');
      setSubmitError(null);
      return;
    }

    setFieldError(null);
    setSubmitError(null);
    setIsVerifying(true);

    try {
      await verifyToken(trimmed);
      setToken(trimmed);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      if (error instanceof AuthVerificationError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('Something went wrong while verifying your token.');
      }
    } finally {
      setIsVerifying(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.wrapper}>
        <SurfaceCard p="xl">
          <Stack gap="lg">
            <Group gap="xs">
              <span className={styles.brandMark} aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M2.5 5.5C4 4 5.5 4 7 5.5C8.5 7 10 7 11.5 5.5C12.3 4.7 13 4.5 13.5 4.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M2.5 10.5C4 9 5.5 9 7 10.5C8.5 12 10 12 11.5 10.5C12.3 9.7 13 9.5 13.5 9.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <Text fw={700} size="lg">
                TaskTide
              </Text>
            </Group>

            <Stack gap={4}>
              <Title order={1} size="h3">
                Sign in with GoREST
              </Title>
              <Text size="sm" c="dimmed">
                Paste your GoREST v3 token. It stays only in this browser tab for your session.
              </Text>
            </Stack>

            <form onSubmit={handleSubmit} noValidate>
              <Stack gap="md">
                {submitError && (
                  <Alert
                    color="red"
                    variant="light"
                    icon={<IconAlertCircle size={16} />}
                    role="alert"
                  >
                    {submitError}
                  </Alert>
                )}

                <PasswordInput
                  label="GoREST API token"
                  placeholder="Paste your token"
                  value={tokenInput}
                  onChange={(event) => {
                    setTokenInput(event.currentTarget.value);
                    if (fieldError) setFieldError(null);
                  }}
                  error={fieldError}
                  disabled={isVerifying}
                  autoFocus
                  required
                />

                <Button type="submit" fullWidth loading={isVerifying}>
                  Sign in
                </Button>
              </Stack>
            </form>
          </Stack>
        </SurfaceCard>
      </div>
    </main>
  );
}
