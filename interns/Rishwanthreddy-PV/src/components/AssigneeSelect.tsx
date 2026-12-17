import { Button, Select, Stack } from '@mantine/core'
import { getAssigneeOptions, useAssignees } from '../api/useAssignees'

type AssigneeSelectProps = {
  value: string | null
  onChange: (id: string | null) => void
  label?: string
  placeholder?: string
  error?: string
}

export function AssigneeSelect({ value, onChange, label, placeholder = 'Assignee', error }: AssigneeSelectProps) {
  const assignees = useAssignees()
  const options = getAssigneeOptions(assignees.data ?? [], value)

  return (
    <Stack gap="xs">
      <Select
        aria-label={label ?? 'Assignee'}
        label={label}
        placeholder={placeholder}
        searchable
        clearable
        clearButtonProps={{ 'aria-label': 'Clear assignee' }}
        value={value}
        onChange={onChange}
        data={options}
        loading={assignees.isFetching}
        nothingFoundMessage={assignees.isFetching ? 'Loading assignees…' : 'No assignees found'}
        error={error ?? (assignees.isError ? 'Could not load assignees.' : undefined)}
      />
      {assignees.isError && (
        <Button variant="default" size="xs" onClick={() => void assignees.refetch()}>
          Retry assignees
        </Button>
      )}
    </Stack>
  )
}
