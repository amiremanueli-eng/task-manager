/**
 * The task shape and the pure operations over it.
 *
 * This module deliberately contains no React. Two reasons: it can be unit
 * tested without a renderer in Milestone 7, and it is the seam Milestone 5
 * replaces — `createTask` currently invents the `id` and `createdAt` that the
 * server will own once there is a server.
 *
 * @typedef {object} Task
 * @property {string} id       Stable identity, used as the React list key.
 * @property {string} title    User-visible description. Never empty.
 * @property {boolean} completed
 * @property {string} createdAt ISO-8601 timestamp.
 */

/** The three states the list can be narrowed to. */
export const STATUS_FILTERS = {
  ALL: 'all',
  ACTIVE: 'active',
  COMPLETED: 'completed',
};

/**
 * Build a task from a raw title.
 *
 * @param {string} title
 * @returns {Task}
 */
export function createTask(title) {
  return {
    id: crypto.randomUUID(),
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Narrow a list by free-text query and completion status.
 *
 * Returns a new array and never mutates the input, so callers can treat the
 * result as derived data rather than a second source of truth.
 *
 * @param {Task[]} tasks
 * @param {{ query?: string, status?: string }} [criteria]
 * @returns {Task[]}
 */
export function filterTasks(tasks, criteria = {}) {
  const { query = '', status = STATUS_FILTERS.ALL } = criteria;
  const needle = query.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesQuery = needle === '' || task.title.toLowerCase().includes(needle);
    const matchesStatus =
      status === STATUS_FILTERS.ALL ||
      (status === STATUS_FILTERS.ACTIVE && !task.completed) ||
      (status === STATUS_FILTERS.COMPLETED && task.completed);

    return matchesQuery && matchesStatus;
  });
}
