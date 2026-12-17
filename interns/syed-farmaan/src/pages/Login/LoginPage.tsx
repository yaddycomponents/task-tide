import { useState, type FormEvent } from 'react';
import { Anchor, Button, Paper, PasswordInput, Text, Title } from '@mantine/core';
import { useLocation, useNavigate } from 'react-router';
import { verifyToken } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import classes from './LoginPage.module.css';

const DEFAULT_REDIRECT = '/board';

// The shape ProtectedRoute puts in location.state when it redirects here.
type RedirectState = { from: { pathname: string; search: string } };

// location.state can hold anything, so check its shape before trusting it.
function isRedirectState(state: unknown): state is RedirectState {
  if (typeof state !== 'object' || state === null || !('from' in state)) {
    return false;
  }
  const { from } = state;
  return (
    typeof from === 'object' &&
    from !== null &&
    'pathname' in from &&
    typeof from.pathname === 'string' &&
    'search' in from &&
    typeof from.search === 'string'
  );
}

export function LoginPage() {
  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();

  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = token.trim();
    if (!trimmed) {
      setError('Please enter your GoREST token.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await verifyToken(trimmed);
      login(trimmed);
      const redirectTo = isRedirectState(location.state)
        ? location.state.from.pathname + location.state.from.search
        : DEFAULT_REDIRECT;
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={classes.page}>
      <Paper withBorder radius="lg" p="xl" className={classes.card}>
        <div className={classes.brand}>
          <span className={classes.logoMark} aria-hidden="true">
            T
          </span>
          <Text component="span" fw={700} size="lg">
            TaskTide
          </Text>
        </div>

        <div>
          <Title order={1} size="h3">
            Log in
          </Title>
          <Text size="sm" c="dimmed" mt={4}>
            Paste your GoREST access token. It's kept for this browser tab only.
          </Text>
        </div>

        <form onSubmit={handleSubmit} className={classes.form}>
          <PasswordInput
            label="GoREST token"
            placeholder="Paste your token"
            value={token}
            onChange={(event) => {
              setToken(event.currentTarget.value);
              setError(null);
            }}
            error={error}
            autoComplete="off"
            spellCheck={false}
          />
          <Button type="submit" fullWidth loading={isSubmitting}>
            Log in
          </Button>
        </form>

        <Text size="xs" c="dimmed">
          No token yet?{' '}
          <Anchor href="https://gorest.co.in/" target="_blank" rel="noreferrer" size="xs">
            Get one from GoREST
          </Anchor>
        </Text>
      </Paper>
    </main>
  );
}
