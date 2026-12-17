import { Button, Center, Paper, Stack, Text, Title } from '@mantine/core';
import { Link } from 'react-router';
import { ThemeToggle } from '../../components/ThemeToggle';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <Center mih="100dvh" p="md" className={styles.page}>
      <div className={styles.themeToggle}><ThemeToggle /></div>
      <Paper withBorder shadow="xs" radius="md" p="xl" w="100%" maw={420}>
        <Stack gap="sm" align="flex-start">
          <Title order={1} fz="1.5rem" lh="2rem" fw={600}>
            404 — Page not found
          </Title>
          <Text size="sm" c="dimmed">
            The page you tried to open does not exist.
          </Text>
          <Button component={Link} to="/tasks" size="sm" mt="xs">
            Go to tasks
          </Button>
        </Stack>
      </Paper>
    </Center>
  );
}
