import { useState, type FormEvent } from 'react';
import { Anchor, Button, Paper, PasswordInput, Text, Title } from '@mantine/core';
import { verifyToken } from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import { Logo } from '../../components/Logo/Logo';
import classes from './LoginPage.module.css';

export function LoginPage() {
  const login = useAuthStore((state) => state.login);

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
      // Saving the token is all we do: GuestRoute sees it and redirects.
      login(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className={classes.page}>
      <Paper withBorder radius="lg" p="xl" className={classes.card}>
        <Logo />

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
