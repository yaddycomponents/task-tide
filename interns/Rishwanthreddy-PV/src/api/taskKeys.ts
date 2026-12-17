export const taskListsKey = ['tasks', 'list'] as const
export const taskDetailKey = (id: string | undefined) => ['tasks', 'detail', id] as const
export const taskEditKey = (id: string) => ['tasks', 'edit', id] as const
