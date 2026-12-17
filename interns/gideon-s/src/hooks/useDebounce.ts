// Returns the text only after it has stopped changing for `delay` milliseconds.
import { useEffect, useState } from 'react'

export function useDebounce(value: string, delay: number): string {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    // Start a timer each time the text changes; when it fires, pass the text on
    const timer = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cancel the previous timer when the text changes again, so only the last one fires
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
