import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { updateTask } from './tasks';
import type { Page, Task, TaskStatus } from './types';

interface UpdateStatusVariables {
  taskId: string;
  status: TaskStatus;
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, status }: UpdateStatusVariables) =>
      updateTask(taskId, { status }),
    onMutate: async ({ taskId, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks', 'list'] });

      const previousLists = queryClient.getQueriesData<
        InfiniteData<Page<Task>>
      >({
        queryKey: ['tasks', 'list'],
      });

      queryClient.setQueriesData<InfiniteData<Page<Task>>>(
        { queryKey: ['tasks', 'list'] },
        (old) => {
          if (!old) return old;

          return {
            ...old,
            pages: old.pages.map((page) => ({
              ...page,
              data: page.data.map((task) =>
                task.id === taskId ? { ...task, status } : task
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
        title: 'Could not update status',
        message:
          error instanceof Error ? error.message : 'Status update failed.',
        color: 'red',
      });
    },
    onSettled: async (_data, _error, { taskId }) => {
      await queryClient.invalidateQueries({ queryKey: ['tasks', 'list'] });
      await queryClient.invalidateQueries({
        queryKey: ['tasks', 'detail', taskId],
      });
    },
  });
}
