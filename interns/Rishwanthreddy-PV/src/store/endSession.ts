import type { QueryClient } from '@tanstack/react-query'
import { useSessionStore } from './session'

export async function endSession(queryClient: QueryClient) {
  const token = useSessionStore.getState().token
  if (token === null) return

  await queryClient.cancelQueries()
  const session = useSessionStore.getState()
  if (session.token !== token) return

  queryClient.clear()
  session.clearToken()
}
