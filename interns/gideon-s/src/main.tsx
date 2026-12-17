// Starts React and provides routing, the theme, query cache and notifications.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import '@mantine/core/styles.css'
import '@mantine/dates/styles.css'
import '@mantine/notifications/styles.css'

import { cssVariablesResolver, theme } from './theme'
import { queryClient } from './api/client'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <MantineProvider
        theme={theme}
        cssVariablesResolver={cssVariablesResolver}
      >
        <Notifications />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </MantineProvider>
      {import.meta.env.DEV &&
        new URLSearchParams(window.location.search).has('devtools') && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
    </QueryClientProvider>
  </StrictMode>,
)
