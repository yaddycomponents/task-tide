// Validate dates strictly: dayjs alone normalises impossible dates such as February 30.
import dayjs from 'dayjs'

export function getDueDateError(value: string) {
  if (!value) return ''
  const date = dayjs(value)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !date.isValid() ||
    date.format('YYYY-MM-DD') !== value
  ) {
    return 'Enter a valid date.'
  }
  if (date.isBefore(dayjs(), 'day')) return 'Pick today or a later date.'
  return ''
}
