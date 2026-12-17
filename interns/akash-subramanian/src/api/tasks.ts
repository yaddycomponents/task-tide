import { apiFetch } from "./client";
import type {
  CreateTaskInput,
  Page,
  Task,
  TaskListParams,
  UpdateTaskInput,
} from "./types";

export function buildTasksQueryString(params: TaskListParams = {}): string {
  const searchParams = new URLSearchParams();

  searchParams.set("page[size]", String(params.pageSize ?? 25));
  searchParams.set("include", "user");

  if (params.includeCount) {
    searchParams.set("page[count]", "true");
  }

  if (params.after) {
    searchParams.set("page[after]", params.after);
  }

  if (params.statuses && params.statuses.length > 0) {
    searchParams.set("filter[status]", params.statuses.join(","));
  }

  if (params.priorities && params.priorities.length > 0) {
    searchParams.set("filter[priority]", params.priorities.join(","));
  }

  if (params.userId) {
    searchParams.set("filter[user_id]", params.userId);
  }

  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    searchParams.set("search", trimmedSearch);
  }

  searchParams.set("sort", params.sort ?? "-created_at");

  return searchParams.toString();
}

export function listTasks(params: TaskListParams = {}): Promise<Page<Task>> {
  const query = buildTasksQueryString(params);
  return apiFetch<Page<Task>>(`/tasks?${query}`);
}

export function getTask(id: string): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}?include=user`);
}

export function createTask(input: CreateTaskInput): Promise<Task> {
  return apiFetch<Task>("/tasks", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: UpdateTaskInput): Promise<Task> {
  return apiFetch<Task>(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string): Promise<void> {
  return apiFetch<void>(`/tasks/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
