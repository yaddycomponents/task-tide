import type { Page, Task } from './types';
import type { TaskListParams } from './tasks';

type TaskPageFetcher = (params: TaskListParams) => Promise<Page<Task>>;

export async function fetchEditableTasksPage(
  filters: Omit<TaskListParams, 'after'>,
  initialCursor: string | null,
  fetchPage: TaskPageFetcher
): Promise<Page<Task>> {
  let cursor = initialCursor;

  while (true) {
    const page = await fetchPage({ ...filters, after: cursor });
    const editableTasks = page.data.filter((task) => !task.read_only);

    if (
      editableTasks.length > 0 ||
      !page.meta.has_more ||
      !page.meta.next_cursor ||
      page.meta.next_cursor === cursor
    ) {
      return { ...page, data: editableTasks };
    }

    cursor = page.meta.next_cursor;
  }
}
