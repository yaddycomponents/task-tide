import { createTheme, localStorageColorSchemeManager } from '@mantine/core'

export const colorSchemeManager = localStorageColorSchemeManager({ key: 'tasktide-color-scheme' })

export const theme = createTheme({
  primaryColor: 'tide',
  primaryShade: 6,
  fontFamily: 'Inter, system-ui, sans-serif',
  defaultRadius: 'md',
  radius: { panel: '0.75rem' },
  spacing: { section: '1.5rem' },
  headings: {
    fontWeight: '600',
    sizes: { h1: { fontSize: '1.5rem', lineHeight: '2rem' } },
  },
  colors: {
    tide: [
      '#F0FDFA',
      '#CCFBF1',
      '#99F6E4',
      '#5EEAD4',
      '#2DD4BF',
      '#14B8A6',
      '#0B7A6B',
      '#0A6B5E',
      '#0B564D',
      '#0C463F',
    ],
  },
})
