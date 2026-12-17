import { useState, type FormEvent } from 'react';
import {
  Button,
  Container,
  Group,
  Paper,
  PasswordInput,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from '@mantine/core';
import { IconWaveSine } from '@tabler/icons-react';
import { Navigate, useNavigate } from 'react-router';
import { verifyToken } from '../../api';
import { useAuthStore } from '../../store';

export function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const login = useAuthStore((state) => state.login);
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
      setError('Please paste your GoREST token.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await verifyToken(trimmed);
      login(trimmed);
      navigate('/tasks', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify token.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Container size="xs" py="xl">
      <Paper p="lg" radius="md" withBorder shadow="xs">
        <Stack gap="md">
          <Group gap="sm">
            <ThemeIcon size={32} radius="md" color="tide" variant="filled">
              <IconWaveSine size={18} />
            </ThemeIcon>
            <Title order={1} size="h3">
              Sign in to TaskTide
            </Title>
          </Group>

          <Text size="sm" c="dimmed">
            Paste your GoREST v3 personal access token. It stays only in this browser tab for your
            session.
          </Text>

          <form onSubmit={handleSubmit}>
            <Stack gap="md">
              <PasswordInput
                label="GoREST API Token"
                placeholder="Paste your token here"
                value={tokenInput}
                onChange={(event) => {
                  setTokenInput(event.currentTarget.value);
                  if (error) {
                    setError(null);
                  }
                }}
                error={error}
                withAsterisk
                autoComplete="off"
                disabled={isSubmitting}
              />

              <Button type="submit" fullWidth loading={isSubmitting}>
                Sign in
              </Button>
            </Stack>
          </form>
        </Stack>
      </Paper>
    </Container>
  );
}
