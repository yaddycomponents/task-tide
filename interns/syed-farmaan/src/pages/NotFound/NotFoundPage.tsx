import { Button, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { HOME_PATH } from '../../routes';
import classes from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <main className={classes.page}>
      <Stack align="center" gap="sm">
        <Title order={1}>Page not found</Title>
        <Text c="dimmed">The page you're looking for doesn't exist or has moved.</Text>
        <Button component={Link} to={HOME_PATH} mt="md">
          Back to the board
        </Button>
      </Stack>
    </main>
  );
}
