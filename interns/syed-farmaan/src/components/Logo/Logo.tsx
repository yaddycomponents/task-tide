import { Text } from '@mantine/core';
import classes from './Logo.module.css';

// The TaskTide mark + name, shared by the sidebar and the login page.
export function Logo() {
  return (
    <div className={classes.logo}>
      <span className={classes.mark} aria-hidden="true">
        T
      </span>
      <Text component="span" fw={700} size="lg">
        TaskTide
      </Text>
    </div>
  );
}
