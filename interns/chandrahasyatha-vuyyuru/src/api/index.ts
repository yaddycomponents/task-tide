// All GoREST API requests, typed models (Task, User, Page<T>), and TanStack Query hooks live here.
export { verifyToken } from './auth';
export { ApiError, apiFetch } from './client';
export type { ApiFetchOptions } from './client';
export { queryClient } from './queryClient';
export { createTask, deleteTask, getTask, listTasks, updateTask } from './tasks';
export { useCreateTask, useDeleteTask, useUpdateTask } from './useTaskMutations';
export { useTask, useTasks } from './useTasks';
export { useUpdateTaskStatus } from './useUpdateTaskStatus';
export { useUsers } from './useUsers';
export { listUsers } from './users';
export type { UserListParams } from './users';
export type {
  ApiFieldError,
  ApiProblemDetails,
  CreateTaskInput,
  Page,
  PageMeta,
  Task,
  TaskListParams,
  TaskPriority,
  TaskSort,
  TaskStatus,
  UpdateTaskInput,
  User,
} from './types';
