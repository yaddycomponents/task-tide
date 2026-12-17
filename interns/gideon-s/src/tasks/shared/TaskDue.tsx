// Shows a task's due date: "Today", "Dec 20", "No due date", or a red "Overdue · Dec 15".
import { Text } from '@mantine/core'
import dayjs from 'dayjs'
import type { Task } from '../../api/types'
import classes from './TaskDue.module.css'

export function TaskDue({ task }: { task: Task }) {
  if (!task.due_on) {
    return <Text className={classes.due}>No due date</Text>
  }

  const date = dayjs(task.due_on)

  // Only open tasks can be overdue; a done task is finished, whatever its date
  if (task.status !== 'done' && date.isBefore(dayjs(), 'day')) {
    return (
      <Text className={`${classes.due} ${classes.overdue}`}>
        Overdue · {date.format('MMM D')}
      </Text>
    )
  }

  const label = date.isSame(dayjs(), 'day') ? 'Today' : date.format('MMM D')
  return <Text className={classes.due}>{label}</Text>
}
