// The "Priority" and "Assignee" filter buttons. The parent keeps their values in the URL.
import { Button, Checkbox, Popover, Select, Stack, Text } from '@mantine/core'
import { useUsers } from '../../api/useUsers'
import { FilterIcon } from '../../components/Icons'
import classes from './TaskFilters.module.css'

const priorities = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
]

type TaskFiltersProps = {
  // Comma list from the URL, like "high,urgent" ('' means all)
  priority: string
  userId: string
  onChange: (name: string, value: string) => void
}

export function TaskFilters({ priority, userId, onChange }: TaskFiltersProps) {
  const users = useUsers()
  const selected = priority ? priority.split(',') : []

  // "Priority (2)" when two priorities are ticked
  const priorityLabel =
    selected.length > 0 ? `Priority (${selected.length})` : 'Priority'
  const assigneeLabel = userId ? 'Assignee (1)' : 'Assignee'

  return (
    <>
      <Popover position="bottom-end" shadow="sm">
        <Popover.Target>
          <Button
            variant="default"
            leftSection={<FilterIcon />}
            className={classes.button}
          >
            {priorityLabel}
          </Button>
        </Popover.Target>
        <Popover.Dropdown>
          <Checkbox.Group
            label="Filter by priority"
            value={selected}
            onChange={(value) => onChange('priority', value.join(','))}
          >
            <Stack gap="sm" mt="sm">
              {priorities.map((item) => (
                <Checkbox
                  key={item.value}
                  value={item.value}
                  label={item.label}
                />
              ))}
            </Stack>
          </Checkbox.Group>
          <Button
            variant="subtle"
            size="xs"
            mt="sm"
            onClick={() => onChange('priority', '')}
          >
            Clear priorities
          </Button>
        </Popover.Dropdown>
      </Popover>
      <Popover position="bottom-end" shadow="sm">
        <Popover.Target>
          <Button variant="default" className={classes.button}>
            {assigneeLabel}
          </Button>
        </Popover.Target>
        <Popover.Dropdown className={classes.assigneeDropdown}>
          <Select
            label="Filter by assignee"
            placeholder={users.isPending ? 'Loading people…' : 'Anyone'}
            data={
              users.data?.data.map((user) => ({
                value: user.id,
                label: user.name,
              })) ?? []
            }
            searchable
            nothingFoundMessage={
              users.isPending
                ? 'Loading people…'
                : users.isError
                  ? 'Could not load people.'
                  : 'No matching people. Add people from the task form.'
            }
            clearable
            value={userId || null}
            onChange={(value) => onChange('userId', value ?? '')}
            comboboxProps={{ withinPortal: false }}
          />
          {users.isError && (
            <>
              <Text size="sm" c="red" mt="xs">
                Could not load people.
              </Text>
              <Button
                size="xs"
                variant="subtle"
                onClick={() => users.refetch()}
              >
                Retry
              </Button>
            </>
          )}
        </Popover.Dropdown>
      </Popover>
    </>
  )
}
