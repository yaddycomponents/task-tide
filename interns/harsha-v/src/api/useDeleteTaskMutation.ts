import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteTask } from './tasks';

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: string) => deleteTask(taskId),
    onSuccess: async (_result, deletedId) => {
      await queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.removeQueries({ queryKey: ['task', deletedId], exact: true });
    },
  });
}
