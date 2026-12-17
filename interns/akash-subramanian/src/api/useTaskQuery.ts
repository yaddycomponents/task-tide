import { useQuery } from '@tanstack/react-query';
import { getTask } from './tasks';

export function useTaskQuery(id: string | undefined) {
  return useQuery({
    queryKey: ['tasks', 'detail', id],
    queryFn: () => getTask(id!),
    enabled: Boolean(id),
  });
}
