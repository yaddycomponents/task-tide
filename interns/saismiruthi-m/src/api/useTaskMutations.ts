import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query';
import { createTask, deleteTask, updateTask } from './tasks';
import type { Page, Task, TaskCreateInput, TaskStatus, TaskUpdateInput } from './types';

interface UpdateTaskVariables {
  id: string;
  input: TaskUpdateInput;
}

export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TaskCreateInput) => createTask(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: UpdateTaskVariables) => updateTask(id, input),
    onSuccess: (_task, variables) =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        queryClient.invalidateQueries({ queryKey: ['tasks', 'detail', variables.id] }),
      ]),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: ['tasks', 'detail', id] });
      return queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

interface UpdateTaskStatusVariables {
  id: string;
  status: TaskStatus;
}

interface StatusMutationContext {
  previous: Array<[QueryKey, unknown]>;
}

interface InfiniteTasksData {
  pages: Page<Task>[];
  pageParams: unknown[];
}

function updateTaskStatusInCache(data: unknown, id: string, status: TaskStatus): unknown {
  if (data === null || typeof data !== 'object') {
    return data;
  }

  if ('pages' in data && Array.isArray((data as { pages: unknown }).pages)) {
    const infiniteData = data as InfiniteTasksData;
    return {
      ...infiniteData,
      pages: infiniteData.pages.map((page) => ({
        ...page,
        data: page.data.map((task) => (task.id === id ? { ...task, status } : task)),
      })),
    };
  }

  const task = data as Task;
  return task.id === id ? { ...task, status } : data;
}

export function useUpdateTaskStatus() {
  const queryClient = useQueryClient();

  return useMutation<Task, Error, UpdateTaskStatusVariables, StatusMutationContext>({
    mutationFn: ({ id, status }) => updateTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const previous = queryClient.getQueriesData({ queryKey: ['tasks'] });
      queryClient.setQueriesData({ queryKey: ['tasks'] }, (data) =>
        updateTaskStatusInCache(data, id, status)
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      context?.previous.forEach(([queryKey, data]) => queryClient.setQueryData(queryKey, data));
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });
}


