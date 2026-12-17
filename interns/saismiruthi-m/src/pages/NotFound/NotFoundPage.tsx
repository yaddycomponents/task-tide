import { Container, Paper, Text, Title } from '@mantine/core';

export function NotFoundPage() {
  return (
    <Container size="xs" py="xl">
      <Paper p="lg" radius="md" withBorder>
        <Title order={1} size="h3">
          404 — Page not found
        </Title>
        <Text size="sm" c="dimmed" mt="xs">
          That route does not exist in TaskTide.
        </Text>
      </Paper>
    </Container>
  );
}
