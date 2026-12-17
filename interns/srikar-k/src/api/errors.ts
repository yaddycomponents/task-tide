import { ApiError } from './client';

export const TASK_FORM_FIELDS = [
  'title',
  'description',
  'status',
  'priority',
  'due_on',
  'user_id',
] as const;

export type TaskFormField = (typeof TASK_FORM_FIELDS)[number];

function isTaskFormField(value: string): value is TaskFormField {
  return (TASK_FORM_FIELDS as readonly string[]).includes(value);
}

/**
 * Extracts field-level 422 errors (using RFC 9457 `pointer` -> field name)
 * and a top-level fallback message for non-field or non-422 errors.
 */
export function parseValidationErrors(error: unknown): {
  fieldErrors: Partial<Record<TaskFormField, string>>;
  formError: string | null;
} {
  if (!(error instanceof ApiError)) {
    return { fieldErrors: {}, formError: 'Something went wrong. Please try again.' };
  }

  if (error.status === 422) {
    const body: unknown = error.body;
    const list =
      typeof body === 'object' && body !== null && 'errors' in body && Array.isArray(body.errors)
        ? body.errors
        : [];

    const fieldErrors: Partial<Record<TaskFormField, string>> = {};
    const extra: string[] = [];

    for (const item of list) {
      if (typeof item !== 'object' || item === null) continue;
      const pointer = 'pointer' in item && typeof item.pointer === 'string' ? item.pointer : '';
      const detail =
        'detail' in item && typeof item.detail === 'string' ? item.detail : 'Invalid value';
      const key = pointer.replace(/^\//, '');

      if (isTaskFormField(key) && !fieldErrors[key]) {
        fieldErrors[key] = detail;
      } else {
        extra.push(detail);
      }
    }

    const matched = Object.keys(fieldErrors).length > 0;
    return {
      fieldErrors,
      formError: matched ? null : (extra[0] ?? 'Please check the form and try again.'),
    };
  }

  return { fieldErrors: {}, formError: error.message };
}
