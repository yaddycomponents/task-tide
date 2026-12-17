import assert from 'node:assert/strict';
import test from 'node:test';
import { fetchEditableTasksPage } from '../src/api/fetchEditableTasksPage.ts';

function task(id, read_only = false, due_on = null) {
  return {
    id,
    title: id,
    description: null,
    status: 'todo',
    priority: 'low',
    due_on,
    user_id: null,
    read_only,
  };
}

function page(data, next_cursor, has_more) {
  return { data, meta: { next_cursor, has_more } };
}

test('mixed pages filter samples and continue Load more from the returned cursor', async () => {
  const requests = [];
  const responses = new Map([
    [null, page([task('editable-1'), task('sample-1', true)], 'cursor-1', true)],
    ['cursor-1', page([task('sample-2', true), task('editable-2')], null, false)],
  ]);
  const fetchPage = async (params) => {
    requests.push(params.after);
    return responses.get(params.after);
  };

  const first = await fetchEditableTasksPage({ search: 'task' }, null, fetchPage);
  const second = await fetchEditableTasksPage(
    { search: 'task' },
    first.meta.next_cursor,
    fetchPage
  );

  assert.deepEqual(first.data.map(({ id }) => id), ['editable-1']);
  assert.equal(first.meta.next_cursor, 'cursor-1');
  assert.deepEqual(second.data.map(({ id }) => id), ['editable-2']);
  assert.deepEqual(requests, [null, 'cursor-1']);
});

test('skips consecutive sample-only pages until it finds editable tasks', async () => {
  const requests = [];
  const responses = new Map([
    [null, page([task('sample-1', true)], 'cursor-1', true)],
    ['cursor-1', page([task('sample-2', true)], 'cursor-2', true)],
    ['cursor-2', page([task('editable-1'), task('sample-3', true)], 'cursor-3', true)],
  ]);
  const fetchPage = async (params) => {
    requests.push(params.after);
    return responses.get(params.after);
  };

  const result = await fetchEditableTasksPage({}, null, fetchPage);

  assert.deepEqual(result.data.map(({ id }) => id), ['editable-1']);
  assert.equal(result.meta.next_cursor, 'cursor-3');
  assert.deepEqual(requests, [null, 'cursor-1', 'cursor-2']);
});

test('returns an empty final page without a next cursor when only samples remain', async () => {
  const requests = [];
  const responses = new Map([
    [null, page([task('editable-1')], 'cursor-1', true)],
    ['cursor-1', page([task('sample-final', true, '2020-01-01')], null, false)],
  ]);
  const fetchPage = async (params) => {
    requests.push(params.after);
    return responses.get(params.after);
  };

  const first = await fetchEditableTasksPage({}, null, fetchPage);
  const final = await fetchEditableTasksPage({}, first.meta.next_cursor, fetchPage);
  const listTasks = [...first.data, ...final.data];
  const overdueCount = listTasks.filter((item) => item.due_on && item.status !== 'done').length;

  assert.deepEqual(final.data, []);
  assert.equal(final.meta.has_more, false);
  assert.equal(final.meta.next_cursor, null);
  assert.deepEqual(requests, [null, 'cursor-1']);
  assert.equal(overdueCount, 0, 'a read-only overdue task is absent from the list count');
});
