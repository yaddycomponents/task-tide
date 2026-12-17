import { Button, Menu, SegmentedControl, TextInput } from '@mantine/core'
import type { Ref } from 'react'
import type { TaskFilters } from '../api/tasks'
import { taskPriorities, taskStatuses, type TaskPriority, type TaskStatus } from '../api/types'
import { AssigneeSelect } from './AssigneeSelect'
import { SearchIcon } from './SearchIcon'
import { priorityLabels, statusLabels } from './taskLabels'
import styles from './TaskFiltersBar.module.css'

const statusOptions = [
  { value: 'all' as const, label: 'All' },
  ...taskStatuses.map((value) => ({ value, label: statusLabels[value].label })),
]

type TaskFiltersBarProps = {
  filters: TaskFilters
  searchDraft: string
  searchRef: Ref<HTMLInputElement>
  onSearchChange: (value: string) => void
  onStatusChange: (status: TaskStatus | null) => void
  onPriorityChange: (priorities: readonly TaskPriority[]) => void
  onAssigneeChange: (id: string | null) => void
}

export function TaskFiltersBar({
  filters,
  searchDraft,
  searchRef,
  onSearchChange,
  onStatusChange,
  onPriorityChange,
  onAssigneeChange,
}: TaskFiltersBarProps) {
  const selected = filters.priorities ?? []

  return (
    <div className={styles.toolbar} role="group" aria-label="Task filters">
      <SegmentedControl<TaskStatus | 'all'>
        aria-label="Status"
        className={styles.status}
        size="sm"
        value={filters.status ?? 'all'}
        onChange={(value) => onStatusChange(value === 'all' ? null : value)}
        data={statusOptions}
      />
      <div className={styles.searchFilters}>
        <TextInput
          ref={searchRef}
          id="task-search"
          className={styles.search}
          aria-label="Search tasks"
          placeholder="Search"
          type="search"
          leftSection={<SearchIcon />}
          value={searchDraft}
          onChange={(event) => onSearchChange(event.currentTarget.value)}
        />
        <Menu position="bottom-end">
          <Menu.Target>
            <Button variant="default" className={styles.priority}>
              Priority{selected.length > 0 && ` (${selected.length})`}
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            {taskPriorities.map((priority) => (
              <Menu.CheckboxItem
                key={priority}
                checked={selected.includes(priority)}
                onChange={(checked) => onPriorityChange(
                  checked ? [...selected, priority] : selected.filter((item) => item !== priority),
                )}
              >
                {priorityLabels[priority].label}
              </Menu.CheckboxItem>
            ))}
          </Menu.Dropdown>
        </Menu>
        <div className={styles.assignee}>
          <AssigneeSelect value={filters.assigneeId ?? null} onChange={onAssigneeChange} />
        </div>
      </div>
    </div>
  )
}
