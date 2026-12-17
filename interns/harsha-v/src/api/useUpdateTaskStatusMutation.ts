import {
  type InfiniteData,
  type QueryKey,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import type { Page, Task, TaskStatus } from './types';
import { updateTaskStatus } from './tasks';
import type { TaskQueryFilters } from './useTasksQuery';

interface UpdateTaskStatusVariables {
  taskId: string;
  status: TaskStatus;
}

interface UpdateTaskStatusContext {
  taskLists: Array<[QueryKey, InfiniteData<Page<Task>> | undefined]>;
  taskDetail: Task | undefined;
}

function updateTaskListCache(
  data: InfiniteData<Page<Task>>,
  taskId: string,
  status: TaskStatus,
  filters: TaskQueryFilters | undefined
): InfiniteData<Page<Task>> {
  const filteredStatuses = filters?.status;
  const statusIsFilteredOut = filteredStatuses && !filteredStatuses.includes(status);
  let foundTask = false;

  const pages = data.pages.map((page) => ({
    ...page,
    data: page.data.flatMap((task) => {
      if (task.id !== taskId) return [task];
      foundTask = true;
      return statusIsFilteredOut ? [] : [{ ...task, status }];
    }),
  }));

  return foundTask ? { ...data, pages } : data;
}

export function useUpdateTaskStatusMutation() {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskStatusVariables, UpdateTaskStatusContext>({
    mutationFn: ({ taskId, status }) => updateTaskStatus(taskId, status),
    onMutate: async ({ taskId, status }) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: ['tasks'] }),
        queryClient.cancelQueries({ queryKey: ['task', taskId], exact: true }),
      ]);

      const taskLists = queryClient.getQueriesData<InfiniteData<Page<Task>>>({
        queryKey: ['tasks'],
      });
      const taskDetail = queryClient.getQueryData<Task>(['task', taskId]);

      taskLists.forEach(([queryKey, data]) => {
        if (!data) return;
        const filters = queryKey[1] as TaskQueryFilters | undefined;
        queryClient.setQueryData(
          queryKey,
          updateTaskListCache(data, taskId, status, filters)
        );
      });

      if (taskDetail) {
        queryClient.setQueryData<Task>(['task', taskId], { ...taskDetail, status });
      }

      return { taskLists, taskDetail };
    },
    onError: (_error, { taskId }, context) => {
      context?.taskLists.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      if (context?.taskDetail) {
        queryClient.setQueryData<Task>(['task', taskId], context.taskDetail);
      }
    },
    onSettled: async (_result, _error, { taskId }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['task', taskId], exact: true }),
      ]);
    },
  });
}
