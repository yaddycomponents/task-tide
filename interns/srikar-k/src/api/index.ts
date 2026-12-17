// All GoREST v3 API requests, types, and TanStack Query hooks live here.
export { AuthVerificationError, verifyToken } from './auth';
export { ApiError, request } from './client';
export { parseValidationErrors, TASK_FORM_FIELDS } from './errors';
export type { TaskFormField } from './errors';
export { createTask, deleteTask, getTask, getTasks, updateTask } from './tasks';
export type { CreateTaskInput, TaskFilters, UpdateTaskInput } from './tasks';
export { TASK_PRIORITIES, TASK_STATUSES } from './types';
export type { ApiErrorBody, Page, Task, TaskPriority, TaskStatus, User, UserStatus } from './types';
export { getUsers, useUsersQuery } from './users';
export {
  taskKeys,
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useMoveTaskStatusMutation,
  useTasksQuery,
  useTaskQuery,
  useUpdateTaskMutation,
} from './useTasks';
