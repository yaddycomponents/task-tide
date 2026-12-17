import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, updateTask } from './tasks';
import type { TaskInput } from './types';

interface SaveTaskVariables {
  id?: string;
  values: TaskInput;
}

export function useSaveTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, values }: SaveTaskVariables) =>
      id ? updateTask(id, values) : createTask(values),
    onSuccess: async (_task, { id }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tasks'] }),
        ...(id ? [queryClient.invalidateQueries({ queryKey: ['task', id] })] : []),
      ]);
    },
  });
}
