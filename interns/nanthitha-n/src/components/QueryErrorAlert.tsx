import { Alert, Button, Group, Text } from '@mantine/core';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router';
import { ApiError, getFriendlyErrorMessage } from '../api';
import { useAuthStore } from '../store';

interface QueryErrorAlertProps {
  title?: string;
  error: unknown;
  onRetry?: () => void;
  backToTasks?: boolean;
}

export function QueryErrorAlert({
  title = 'Something went wrong',
  error,
  onRetry,
  backToTasks = false,
}: QueryErrorAlertProps) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const clearToken = useAuthStore((state) => state.clearToken);

  const isUnauthorized = error instanceof ApiError && error.status === 401;
  const isForbidden = error instanceof ApiError && error.status === 403;
  const isNotFound = error instanceof ApiError && error.status === 404;
  const isRateLimited = error instanceof ApiError && error.status === 429;

  const resolvedTitle = isUnauthorized
    ? 'Session token invalid or expired'
    : isForbidden
      ? 'Permission denied'
      : isNotFound
        ? 'Not found'
        : isRateLimited
          ? 'Rate limit reached'
          : title;

  const message = getFriendlyErrorMessage(error);

  function handleLoginAgain() {
    clearToken();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <Alert color="red" title={resolvedTitle}>
      <Text size="sm" mb="sm">
        {message}
      </Text>
      <Group gap="sm">
        {!isNotFound && onRetry && (
          <Button size="xs" variant="light" color="red" onClick={onRetry}>
            Retry
          </Button>
        )}
        {isUnauthorized && (
          <Button size="xs" variant="filled" color="tide" onClick={handleLoginAgain}>
            Log in again
          </Button>
        )}
        {backToTasks && (
          <Button component={Link} to="/tasks" size="xs" variant="default">
            Back to tasks
          </Button>
        )}
      </Group>
    </Alert>
  );
}
