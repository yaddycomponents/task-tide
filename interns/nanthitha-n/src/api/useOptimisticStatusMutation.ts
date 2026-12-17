import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { getFriendlyErrorMessage } from './client';
import { updateTask } from './tasks';
import type { Page, Task, TaskStatus } from './types';
import { taskKeys } from './useTasksQuery';

interface UpdateStatusVars {
  id: string;
  status: TaskStatus;
}

export function useOptimisticStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    networkMode: 'always',
    mutationFn: ({ id, status }: UpdateStatusVars) => updateTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: taskKeys.all });

      const previousLists = queryClient.getQueriesData<InfiniteData<Page<Task>>>({
        queryKey: taskKeys.all,
      });

      queryClient.setQueriesData<InfiniteData<Page<Task>>>(
        { queryKey: taskKeys.all },
        (old) => {
          if (!old) return old;
          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((task) =>
                task.id === id ? { ...task, status } : task
              ),
            })),
          };
        }
      );

      return { previousLists };
    },
    onError: (error, _variables, context) => {
      if (context?.previousLists) {
        for (const [queryKey, data] of context.previousLists) {
          queryClient.setQueryData(queryKey, data);
        }
      }

      notifications.show({
        color: 'red',
        title: 'Status update failed',
        message: getFriendlyErrorMessage(error, 'Could not update task status.'),
      });
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.id) });
    },
  });
}
