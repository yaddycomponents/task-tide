// Reads task filters from the URL and lets the page change them.
import { useSearchParams } from 'react-router'

export function useTaskFilters() {
  const [searchParams, setSearchParams] = useSearchParams()

  // A missing param means "no filter", so it becomes an empty string
  const filters = {
    status: searchParams.get('status') ?? '',
    priority: searchParams.get('priority') ?? '',
    userId: searchParams.get('userId') ?? '',
    search: searchParams.get('search') ?? '',
  }

  // Changes one filter and keeps the others; an empty value removes it from the URL.
  // replace = true swaps the current history entry instead of adding one (used by search).
  function setFilter(name: string, value: string, replace = false) {
    const next = new URLSearchParams(searchParams)
    if (value === '') {
      next.delete(name)
    } else {
      next.set(name, value)
    }
    setSearchParams(next, { replace })
  }

  return { filters, setFilter }
}
