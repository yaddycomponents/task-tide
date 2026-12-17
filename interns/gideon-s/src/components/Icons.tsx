// Small line icons drawn to match the Figma design, so we don't need an icon library.
// They are decorative (aria-hidden) and take their colour from the text around them (currentColor).
import type { ReactNode } from 'react'

type IconProps = {
  size?: number
}

// Shared frame: a 24-unit drawing scaled to `size` pixels, with 2-unit rounded strokes
function LineIcon({
  size = 20,
  children,
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function SearchIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.35-4.35" />
    </LineIcon>
  )
}

export function PlusIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <path d="M12 5v14M5 12h14" />
    </LineIcon>
  )
}

export function HomeIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1v-9.5Z" />
    </LineIcon>
  )
}

export function BoardIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <rect x="3" y="4" width="5" height="16" rx="1" />
      <rect x="10.5" y="4" width="5" height="11" rx="1" />
      <rect x="18" y="4" width="3" height="7" rx="1" />
    </LineIcon>
  )
}

export function ListIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />
    </LineIcon>
  )
}

export function UsersIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <circle cx="9" cy="8" r="4" />
      <path d="M2 21v-1a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v1M16 3.5a4 4 0 0 1 0 8M22 21v-1a6 6 0 0 0-4-5.6" />
    </LineIcon>
  )
}

export function FilterIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <path d="M3 4h18l-7 8.5V19l-4 2v-8.5L3 4Z" />
    </LineIcon>
  )
}

export function LogoutIcon({ size }: IconProps) {
  return (
    <LineIcon size={size}>
      <path d="M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    </LineIcon>
  )
}

export function LockIcon({ size = 12 }: IconProps) {
  return (
    <LineIcon size={size}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 1 1 8 0v4" />
    </LineIcon>
  )
}

// 32×32 logo: a tide-coloured rounded square (colour from CSS) with two white waves
export function Logomark({ className }: { className?: string }) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
    >
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path
        d="M8 13c2.7-2.7 5.3-2.7 8 0s5.3 2.7 8 0M8 20c2.7-2.7 5.3-2.7 8 0s5.3 2.7 8 0"
        fill="none"
        stroke="white"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}
