import { useState, type FormEvent } from 'react';
import { Button, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { IconKey, IconWaveSine } from '@tabler/icons-react';
import { Navigate, useNavigate } from 'react-router';
import { ApiError } from '../../api/client';
import { verifyToken } from '../../api/tasks';
import { CardBox } from '../../components/CardBox';
import { useAuthStore } from '../../store/authStore';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const token = useAuthStore((state) => state.token);
  const setToken = useAuthStore((state) => state.setToken);
  const navigate = useNavigate();

  const [inputToken, setInputToken] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to="/tasks" replace />;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputToken.trim();

    if (!trimmed) {
      setError('Please enter your GoREST API token.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await verifyToken(trimmed);
      setToken(trimmed);
      navigate('/tasks', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Network error while checking token. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <CardBox className={styles.card}>
        <form onSubmit={handleSubmit}>
          <Stack gap="md">
            <div>
              <div className={styles.brand}>
                <IconWaveSine size={24} color="var(--mantine-color-tide-6)" />
                <Title order={3}>TaskTide</Title>
              </div>
              <Text size="sm" c="dimmed">
                Sign in with your GoREST v3 personal access token.
              </Text>
            </div>

            <PasswordInput
              label="GoREST Token"
              placeholder="Paste your token here"
              leftSection={<IconKey size={16} />}
              value={inputToken}
              onChange={(event) => {
                setInputToken(event.currentTarget.value);
                if (error) setError(null);
              }}
              error={error}
              required
            />

            <Button type="submit" loading={loading} fullWidth>
              Sign in
            </Button>
          </Stack>
        </form>
      </CardBox>
    </div>
  );
}
