import { notifications } from '@mantine/notifications';
import {
  type InfiniteData,
  type QueryKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { ApiError } from './client';
import { updateTask } from './tasks';
import type { Page, Task, TaskStatus } from './types';

export interface UpdateTaskStatusVariables {
  id: string;
  status: TaskStatus;
}

export interface UpdateTaskStatusContext {
  previousTaskLists: Array<[QueryKey, InfiniteData<Page<Task>> | undefined]>;
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    Task,
    Error,
    UpdateTaskStatusVariables,
    UpdateTaskStatusContext
  >({
    mutationFn: ({ id, status }) => updateTask(id, { status }),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      await queryClient.cancelQueries({ queryKey: ['task', id] });

      const previousTaskLists = queryClient.getQueriesData<
        InfiniteData<Page<Task>>
      >({ queryKey: ['tasks'] });

      queryClient.setQueriesData<InfiniteData<Page<Task>>>(
        { queryKey: ['tasks'] },
        (oldData) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            pages: oldData.pages.map((page) => ({
              ...page,
              data: page.data.map((task) =>
                task.id === id ? { ...task, status } : task,
              ),
            })),
          };
        },
      );

      return { previousTaskLists };
    },

    onError: (error, _variables, context) => {
      if (context?.previousTaskLists) {
        for (const [queryKey, data] of context.previousTaskLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }

      const message =
        error instanceof ApiError
          ? error.message
          : 'Could not update task status. Please try again.';
      notifications.show({
        title: 'Status update failed',
        message,
        color: 'red',
      });
    },

    onSettled: (_data, _error, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      void queryClient.invalidateQueries({ queryKey: ['task', id] });
    },
  });
}
