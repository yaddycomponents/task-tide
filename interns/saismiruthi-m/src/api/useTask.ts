import { useQuery } from '@tanstack/react-query';
import { fetchTask } from './tasks';

export function useTask(id: string | undefined) {
  return useQuery({
    queryKey: ['tasks', 'detail', id],
    queryFn: () => {
      if (!id) {
        throw new Error('A task ID is required to load task details.');
      }
      return fetchTask(id);
    },
    enabled: Boolean(id),
  });
}
