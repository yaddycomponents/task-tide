import { useMutation, useQueryClient, type InfiniteData, type QueryKey } from '@tanstack/react-query';
import { notifications } from '@mantine/notifications';
import { isReadOnlyApiError } from './client';
import { updateTask } from './tasks';
import { getNextStatuses } from './taskStatus';
import type { Page, Task, TaskStatus } from './types';
import type { TaskQueryFilters } from './useTasksQuery';

export interface UpdateTaskStatusVariables {
  id: string;
  currentStatus: TaskStatus;
  nextStatus: TaskStatus;
}

type CachedTaskPages = InfiniteData<Page<Task>, string | null>;
type TaskCacheSnapshot = Array<[QueryKey, CachedTaskPages | undefined]>;

function isAllowedTransition(currentStatus: TaskStatus, nextStatus: TaskStatus): boolean {
  return getNextStatuses(currentStatus).includes(nextStatus);
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskStatusVariables, { snapshots: TaskCacheSnapshot }>({
    mutationFn: ({ id, currentStatus, nextStatus }) => {
      if (!isAllowedTransition(currentStatus, nextStatus)) {
        throw new Error(`Cannot change status from ${currentStatus} to ${nextStatus}.`);
      }

      return updateTask(id, { status: nextStatus });
    },
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      const snapshots = queryClient.getQueriesData<CachedTaskPages>({ queryKey: ['tasks'] });

      for (const [queryKey, cached] of snapshots) {
        if (!cached?.pages.some((page) => page.data.some((task) => task.id === variables.id))) {
          continue;
        }

        const filters = queryKey[1] as TaskQueryFilters | undefined;
        const leavesStatusFilter =
          filters?.status === variables.currentStatus && filters.status !== variables.nextStatus;

        queryClient.setQueryData<CachedTaskPages>(queryKey, {
          ...cached,
          pages: cached.pages.map((page) => ({
            ...page,
            data: page.data.flatMap((task) => {
              if (task.id !== variables.id) return [task];
              return leavesStatusFilter ? [] : [{ ...task, status: variables.nextStatus }];
            }),
            meta: {
              ...page.meta,
              total:
                leavesStatusFilter && page.meta.total !== null
                  ? Math.max(0, page.meta.total - 1)
                  : page.meta.total,
            },
          })),
        });
      }

      return { snapshots };
    },
    onError: (error, _variables, context) => {
      context?.snapshots.forEach(([queryKey, cached]) => {
        queryClient.setQueryData(queryKey, cached);
      });

      notifications.show({
        color: 'red',
        title: 'Could not change task status',
        message: isReadOnlyApiError(error)
          ? "This task is read-only and can't be changed."
          : error.message || 'Please try again.',
      });
    },
    onSettled: async (_task, _error, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['task', variables.id] }),
      ]);
    },
  });
}
