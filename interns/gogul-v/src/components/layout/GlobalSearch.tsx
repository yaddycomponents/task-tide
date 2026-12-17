import { Kbd, TextInput } from '@mantine/core'
import styles from './GlobalSearch.module.css'

export interface GlobalSearchProps {
  onSearch: (query: string) => void
  placeholder?: string
  shortcut?: string
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      viewBox="0 0 20 20"
      width="20"
    >
      <circle cx="8.75" cy="8.75" r="5.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="m12.75 12.75 3.5 3.5" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  )
}

export function GlobalSearch({
  onSearch,
  placeholder = 'Search',
  shortcut = '⌘ K',
}: GlobalSearchProps) {
  return (
    <TextInput
      aria-label="Search TaskTide"
      classNames={{
        input: styles.input,
        root: styles.root,
        section: styles.section,
      }}
      leftSection={<SearchIcon />}
      leftSectionPointerEvents="none"
      leftSectionWidth={44}
      onChange={(event) => onSearch(event.currentTarget.value)}
      placeholder={placeholder}
      rightSection={
        <Kbd aria-hidden="true" className={styles.shortcut}>
          {shortcut}
        </Kbd>
      }
      rightSectionPointerEvents="none"
      rightSectionWidth={56}
      type="search"
    />
  )
}
