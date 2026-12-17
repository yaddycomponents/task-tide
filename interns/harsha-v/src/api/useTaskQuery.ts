import { useQuery } from '@tanstack/react-query';
import { fetchTask } from './tasks';

export function useTaskQuery(id: string | undefined) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTask(id!),
    enabled: Boolean(id),
  });
}
