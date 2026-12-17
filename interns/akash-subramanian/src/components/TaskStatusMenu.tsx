import { Menu, UnstyledButton } from '@mantine/core';
import { ChevronDown } from 'lucide-react';
import type { TaskStatus } from '../api';
import { StatusBadge } from './StatusBadge';

const STATUS_ITEMS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To do' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

interface TaskStatusMenuProps {
  status: TaskStatus;
  readOnly?: boolean;
  onChangeStatus: (nextStatus: TaskStatus) => void;
}

export function TaskStatusMenu({
  status,
  readOnly = false,
  onChangeStatus,
}: TaskStatusMenuProps) {
  if (readOnly) {
    return <StatusBadge status={status} />;
  }

  return (
    <Menu shadow="sm" width={150} withinPortal>
      <Menu.Target>
        <UnstyledButton
          type="button"
          aria-label={`Change status (currently ${status.replace('_', ' ')})`}
        >
          <StatusBadge
            status={status}
            rightSection={<ChevronDown size={12} aria-hidden="true" />}
          />
        </UnstyledButton>
      </Menu.Target>

      <Menu.Dropdown>
        <Menu.Label>Move to</Menu.Label>
        {STATUS_ITEMS.map((item) => (
          <Menu.Item
            key={item.value}
            disabled={item.value === status}
            onClick={() => onChangeStatus(item.value)}
          >
            {item.label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
