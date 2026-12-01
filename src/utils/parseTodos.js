/**
 * The one shape TodoList accepts.
 *
 * @typedef {Object} Todo
 * @property {string} id
 * @property {string} title
 * @property {boolean} completed
 */

/**
 * @param {unknown} v
 * @returns {v is Record<string, unknown>}
 */
function isRecord(v) {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Reads completion from `completed`, `done` or `isCompleted`.
 * Booleans pass through, "true"/"false" convert, missing means false,
 * anything else (e.g. "yes") is ambiguous and rejects the record.
 *
 * @param {Record<string, unknown>} r
 * @returns {boolean | null}
 */
function readCompleted(r) {
  const raw = r.completed ?? r.done ?? r.isCompleted;
  if (raw === undefined || raw === null) return false;
  if (typeof raw === 'boolean') return raw;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  return null;
}

/**
 * Turns either shape this app receives — `Todo[]` or `{ tasks: [...] }` —
 * into one canonical list, and counts what it threw away.
 *
 * @param {unknown} input
 * @returns {{ todos: Todo[], rejected: number }}
 */
export function parseTodos(input) {
  const records = Array.isArray(input)
    ? input
    : isRecord(input) && Array.isArray(input.tasks)
      ? input.tasks
      : null;

  if (records === null) return { todos: [], rejected: 0 };

  /** @type {Todo[]} */
  const todos = [];
  let rejected = 0;

  for (const record of records) {
    if (!isRecord(record)) {
      rejected += 1;
      continue;
    }

    const id = record.id ?? record._id;
    const title = record.title ?? record.text;
    const completed = readCompleted(record);

    const idOk = typeof id === 'string' || typeof id === 'number';
    const titleOk = typeof title === 'string' && title.trim() !== '';

    if (!idOk || !titleOk || completed === null) {
      rejected += 1;
      continue;
    }

    todos.push({ id: String(id), title: title.trim(), completed });
  }

  return { todos, rejected };
}
