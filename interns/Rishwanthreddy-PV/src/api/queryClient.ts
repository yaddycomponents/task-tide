import { QueryCache, QueryClient } from '@tanstack/react-query'
import { endSession } from '../store/endSession'
import { GoRestError } from './client'

export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (error instanceof GoRestError && error.status === 401) {
        void endSession(queryClient)
      }
    },
  }),
})
