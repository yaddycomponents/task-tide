import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { TaskFilters } from '../hooks';
import { apiFetch } from './client';
import type { CreateTaskInput, Page, Task, UpdateTaskInput } from './types';

export interface FetchTasksParams extends TaskFilters {
  cursor?: string;
}

export async function fetchTasksPage(params: FetchTasksParams): Promise<Page<Task>> {
  const query = new URLSearchParams();
  query.set('page[size]', '25');
  query.set('include', 'user');
  query.set('sort', '-created_at');

  if (params.status) {
    query.set('filter[status]', params.status);
  }
  if (params.priorities.length > 0) {
    query.set('filter[priority]', params.priorities.join(','));
  }
  if (params.userId) {
    query.set('filter[user_id]', params.userId);
  }
  if (params.search) {
    query.set('search', params.search);
  }
  if (params.cursor) {
    query.set('page[after]', params.cursor);
  }

  return apiFetch<Page<Task>>(`/tasks?${query.toString()}`);
}

export function useTasksQuery(filters: TaskFilters) {
  return useInfiniteQuery({
    queryKey: ['tasks', filters],
    queryFn: ({ pageParam }) =>
      fetchTasksPage({
        ...filters,
        cursor: pageParam,
      }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) =>
      lastPage.meta.has_more ? (lastPage.meta.next_cursor ?? undefined) : undefined,
  });
}

export async function fetchTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}?include=user`);
}

export function useTaskQuery(id: string | undefined) {
  return useQuery({
    queryKey: ['task', id],
    queryFn: () => fetchTask(id!),
    enabled: Boolean(id),
  });
}

export async function createTask(input: CreateTaskInput): Promise<Task> {
  return apiFetch<Task>('/tasks', {
    method: 'POST',
    body: input,
  });
}

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export interface UpdateTaskVariables {
  id: string;
  input: UpdateTaskInput;
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput,
): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  });
}

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: UpdateTaskVariables) => updateTask(id, input),
    onSuccess: (_updatedTask, { id }) => {
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
      void queryClient.invalidateQueries({ queryKey: ['task', id] });
    },
  });
}

export async function deleteTask(id: string): Promise<void> {
  await apiFetch<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: ['task', id] });
      void queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
