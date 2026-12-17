// Save a real person and update the cached assignee choices immediately.
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createUser } from './users'
import type { Page, User } from './types'

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createUser,
    onSuccess: (user) => {
      queryClient.setQueryData<Page<User>>(['users'], (page) => {
        const people =
          page?.data.filter((person) => person.id !== user.id) ?? []
        people.push(user)
        people.sort((a, b) => a.name.localeCompare(b.name))
        return {
          data: people,
          meta: { has_more: false, next_cursor: null, total: people.length },
        }
      })
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
