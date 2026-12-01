/**
 * The one shape TodoList accepts.
 *
 * @typedef {Object} Todo
 * @property {string} id
 * @property {string} title
 * @property {boolean} completed
 */

// Completion arrives as `completed`, `done` or `isCompleted`.
// true/false pass through, "true"/"false" convert, missing means false,
// anything else (e.g. "yes") is ambiguous -> null, and the record is dropped.
/** @param {any} value */
const toCompleted = (value) => {
  if (value === undefined || value === null) return false;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
};

/**
 * Turns either shape this app receives — an array, or { tasks: [...] } —
 * into one canonical list, and counts what it dropped.
 *
 * @param {any} input
 * @returns {{ todos: Todo[], rejected: number }}
 */
export const parseTodos = (input) => {
  let records = null;
  if (Array.isArray(input)) records = input;
  else if (input && Array.isArray(input.tasks)) records = input.tasks;

  if (!records) return { todos: [], rejected: 0 };

  /** @type {Todo[]} */
  const todos = [];
  let rejected = 0;

  records.forEach((/** @type {any} */ record) => {
    const id = record && (record.id ?? record._id);
    const rawTitle = record && (record.title ?? record.text);
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    const completed = toCompleted(record && (record.completed ?? record.done ?? record.isCompleted));

    if (!id || !title || completed === null) {
      rejected += 1;
      return;
    }

    todos.push({ id: String(id), title, completed });
  });

  return { todos, rejected };
};
