import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createTask, deleteTask, getTask, updateTask } from './tasks';
import type { TaskInput } from './types';
import { taskKeys } from './useTasksQuery';

export function useTaskQuery(id: string | undefined) {
  return useQuery({
    queryKey: taskKeys.detail(id ?? ''),
    queryFn: () => getTask(id!),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: TaskInput) => createTask(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useUpdateTaskMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: Partial<TaskInput>) => updateTask(id, input),
    onSuccess: (updatedTask) => {
      queryClient.setQueryData(taskKeys.detail(id), updatedTask);
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
}
