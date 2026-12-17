import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { updateTask } from './tasks';
import type { Page, Task, TaskStatus } from './types';

interface UpdateStatusVars {
  id: string;
  status: TaskStatus;
}

export function useOptimisticTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: UpdateStatusVars) => updateTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      const previousTasks = queryClient.getQueriesData<InfiniteData<Page<Task>>>({
        queryKey: ['tasks'],
      });

      queryClient.setQueriesData<InfiniteData<Page<Task>>>(
        { queryKey: ['tasks'] },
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

      return { previousTasks };
    },
    onError: (err, _variables, context) => {
      context?.previousTasks.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      notifications.show({
        color: 'red',
        title: 'Status update failed',
        message: err instanceof Error ? err.message : 'Could not update task status.',
      });
    },
    onSettled: (_data, _error, variables) => {
      queryClient.invalidateQueries({ queryKey: ['task', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
