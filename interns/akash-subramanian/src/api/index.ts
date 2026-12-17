// All GoREST v3 HTTP requests, typed models (Task, User, Page<T>), and TanStack Query hooks live here.
export { verifyToken } from './auth';
export { ApiError, apiFetch } from './client';
export {
  buildTasksQueryString,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from './tasks';
export {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useUpdateTaskMutation,
} from './useTaskMutations';
export { useUpdateTaskStatusMutation } from './useStatusMutation';
export { useTaskQuery } from './useTaskQuery';
export { useTasksInfiniteQuery } from './useTasksQuery';
export { useUsersQuery } from './useUsersQuery';
export { createUser, listUsers } from './users';
export type {
  CreateTaskInput,
  CreateUserInput,
  Page,
  PageMeta,
  Task,
  TaskListParams,
  TaskPriority,
  TaskSort,
  TaskStatus,
  UpdateTaskInput,
  User,
  UserListParams,
} from './types';
