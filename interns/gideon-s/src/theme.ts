// Defines the font, sizes, shadows and colour palettes from the Figma design (docs/figma-spec.md).
import { Button, createTheme } from '@mantine/core'
import type { CSSVariablesResolver } from '@mantine/core'
import buttonClasses from './theme.module.css'

export const theme = createTheme({
  primaryColor: 'tide',
  primaryShade: 6,
  fontFamily: 'Inter, system-ui, sans-serif',
  headings: {
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '1.375rem', lineHeight: '1.875rem' },
      h2: { fontSize: '1.125rem', lineHeight: '1.625rem' },
    },
  },
  // Main text colour (Figma text primary)
  black: '#181D27',
  // Figma radii: nav items 6, controls 8, cards and panels 12
  defaultRadius: 'md',
  radius: {
    xs: '0.25rem',
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
  },
  shadows: {
    xs: '0 1px 1px rgba(10, 13, 18, 0.05)',
    sm: '0 1px 2px 0 rgba(10, 13, 18, 0.05)',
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
    // The design's greys: 0 page bg, 1 track, 2 borders, 3 input borders, 5 placeholder, 6 secondary text, 7 tertiary text
    gray: [
      '#FAFAFA',
      '#F5F5F5',
      '#E9EAEB',
      '#D5D7DA',
      '#A4A7AE',
      '#717680',
      '#535862',
      '#414651',
      '#252B37',
      '#181D27',
    ],
    // Badge colours: 0 background, 2 border, 7 text
    red: [
      '#FEF3F2',
      '#FEE4E2',
      '#FECDCA',
      '#FDA29B',
      '#F97066',
      '#F04438',
      '#D92D20',
      '#B42318',
      '#912018',
      '#7A271A',
    ],
    orange: [
      '#FEF6EE',
      '#FDEAD7',
      '#F9DBAF',
      '#F7B27A',
      '#F38744',
      '#EF6820',
      '#E04F16',
      '#B93815',
      '#932F19',
      '#772917',
    ],
    blue: [
      '#EFF8FF',
      '#D1E9FF',
      '#B2DDFF',
      '#84CAFF',
      '#53B1FD',
      '#2E90FA',
      '#1570EF',
      '#175CD3',
      '#1849A9',
      '#194185',
    ],
    green: [
      '#ECFDF3',
      '#DCFAE6',
      '#ABEFC6',
      '#75E0A7',
      '#47CD89',
      '#17B26A',
      '#079455',
      '#067647',
      '#085D3A',
      '#074D31',
    ],
    yellow: [
      '#FFFAEB',
      '#FEF0C7',
      '#FEDF89',
      '#FEC84B',
      '#FDB022',
      '#F79009',
      '#DC6803',
      '#B54708',
      '#93370D',
      '#7A2E0E',
    ],
  },
  components: {
    // Every Button: 40px tall by default, design radius, label and shadow (sizes in theme.module.css)
    Button: Button.extend({
      defaultProps: { size: 'md' },
      classNames: {
        root: buttonClasses.button,
        section: buttonClasses.buttonSection,
      },
    }),
  },
})

// Design colours for Mantine's "default" look (inputs, default buttons): #D5D7DA border, #414651 text
export const cssVariablesResolver: CSSVariablesResolver = (currentTheme) => ({
  variables: {},
  light: {
    '--mantine-color-default-border': currentTheme.colors.gray[3],
    '--mantine-color-default-color': currentTheme.colors.gray[7],
  },
  dark: {},
})
