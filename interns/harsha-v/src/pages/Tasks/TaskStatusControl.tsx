import { useState } from 'react';
import { Group, Menu, UnstyledButton } from '@mantine/core';
import { ChevronDown } from 'lucide-react';
import type { TaskStatus } from '../../api';
import { StatusBadge } from '../../components';
import styles from './TaskStatusControl.module.css';

const STATUS_OPTIONS: Array<{ label: string; value: TaskStatus }> = [
  { label: 'To do', value: 'todo' },
  { label: 'In progress', value: 'in_progress' },
  { label: 'Done', value: 'done' },
];

interface TaskStatusControlProps {
  taskId: string;
  taskTitle: string;
  status: TaskStatus;
  disabled?: boolean;
  onChange: (taskId: string, status: TaskStatus) => void;
}

export function TaskStatusControl({
  taskId,
  taskTitle,
  status,
  disabled = false,
  onChange,
}: TaskStatusControlProps) {
  const [opened, setOpened] = useState(false);
  const selectedStatus = STATUS_OPTIONS.find((option) => option.value === status);

  return (
    <Group gap={4} wrap="nowrap" align="center">
      <StatusBadge status={status} />
      <Menu opened={opened} onChange={setOpened} position="bottom-start" shadow="sm">
        <Menu.Target>
          <UnstyledButton
            className={styles.arrowTrigger}
            aria-label={`Change status for ${taskTitle}; current status ${selectedStatus?.label ?? status}`}
            disabled={disabled}
          >
            <ChevronDown size={13} aria-hidden="true" />
          </UnstyledButton>
        </Menu.Target>

        <Menu.Dropdown className={styles.dropdown}>
          {STATUS_OPTIONS.map((option) => (
            <Menu.Item
              key={option.value}
              color="blue"
              onClick={() => {
                setOpened(false);
                onChange(taskId, option.value);
              }}
            >
              {option.label}
            </Menu.Item>
          ))}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
