import { createTheme } from '@mantine/core'

export const theme = createTheme({
  primaryColor: 'tide',
  primaryShade: 6,
  fontFamily: 'Inter, sans-serif',
  defaultRadius: 'md',
  spacing: {
    xs: '10px',
    sm: '12px',
    md: '16px',
    lg: '20px',
    xl: '32px',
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
