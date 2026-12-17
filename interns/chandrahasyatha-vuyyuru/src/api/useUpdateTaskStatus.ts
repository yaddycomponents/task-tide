import {
  useMutation,
  useQueryClient,
  type InfiniteData,
  type QueryKey,
} from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { updateTask } from './tasks';
import type { Page, Task, TaskStatus } from './types';

interface UpdateTaskStatusVariables {
  id: string;
  status: TaskStatus;
}

interface UpdateTaskStatusContext {
  previousSnapshots: [QueryKey, InfiniteData<Page<Task>> | undefined][];
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskStatusVariables, UpdateTaskStatusContext>({
    mutationFn: ({ id, status }) => updateTask(id, { status }),

    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      const previousSnapshots = queryClient.getQueriesData<InfiniteData<Page<Task>>>({
        queryKey: ['tasks'],
      });

      queryClient.setQueriesData<InfiniteData<Page<Task>>>(
        { queryKey: ['tasks'] },
        (current) => {
          if (!current) return current;
          return {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              data: page.data.map((task) =>
                task.id === id ? { ...task, status } : task
              ),
            })),
          };
        }
      );

      return { previousSnapshots };
    },

    onError: (err, _variables, context) => {
      context?.previousSnapshots.forEach(([queryKey, snapshot]) => {
        queryClient.setQueryData(queryKey, snapshot);
      });
      notifications.show({
        color: 'red',
        title: 'Status update failed',
        message: err.message || 'Could not update task status.',
      });
    },

    onSuccess: (updatedTask, { id }) => {
      queryClient.setQueryData(['task', id], updatedTask);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
