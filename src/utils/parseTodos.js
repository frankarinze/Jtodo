/**
 * Which source a record came from. Part of a task's identity, because the
 * sources have independent ID columns.
 *
 * @typedef {'dashboard' | 'completed' | 'imported'} TaskSource
 */

/**
 * The one shape TodoList accepts.
 *
 * `key` is unique across every source and is what React reconciles on.
 * `sourceId` keeps the original value so a later cross-source match is still
 * possible without re-parsing.
 *
 * @typedef {Object} Todo
 * @property {string} key
 * @property {TaskSource} source
 * @property {string} sourceId
 * @property {string} title
 * @property {boolean} completed
 */

/**
 * @typedef {Object} ParsedTodos
 * @property {Todo[]} todos
 * @property {number} rejected
 */

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
const isRecord = (value) => typeof value === 'object' && value !== null;

// Completion arrives as `completed`, `done` or `isCompleted`.
// true/false pass through, "true"/"false" convert, missing means false,
// anything else (e.g. "yes") is ambiguous -> null, and the record is dropped.
/**
 * @param {unknown} value
 * @returns {boolean | null}
 */
const toCompleted = (value) => {
  if (value === undefined || value === null) return false;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
};

/** Either shape this app receives: a bare array, or `{ tasks: [...] }`. */
/**
 * @param {unknown} input
 * @returns {unknown[] | null}
 */
const toRecords = (input) => {
  if (Array.isArray(input)) return input;
  if (isRecord(input) && Array.isArray(input.tasks)) return input.tasks;
  return null;
};

/**
 * Turns one source's payload into canonical todos, and counts what it dropped.
 * Identity is namespaced by source, so two sources that both number a task 101
 * stay two separate rows instead of one quietly overwriting the other.
 *
 * @param {unknown} input
 * @param {TaskSource} source
 * @returns {ParsedTodos}
 */
export const parseTodos = (input, source) => {
  const records = toRecords(input);
  if (!records) return { todos: [], rejected: 0 };

  /** @type {Todo[]} */
  const todos = [];
  let rejected = 0;

  records.forEach((record) => {
    if (!isRecord(record)) {
      rejected += 1;
      return;
    }

    const rawId = record.id ?? record._id;
    const rawTitle = record.title ?? record.text;
    const completed = toCompleted(record.completed ?? record.done ?? record.isCompleted);

    const sourceId =
      typeof rawId === 'string' || typeof rawId === 'number' ? String(rawId) : '';
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';

    if (!sourceId || !title || completed === null) {
      rejected += 1;
      return;
    }

    todos.push({ key: `${source}:${sourceId}`, source, sourceId, title, completed });
  });

  return { todos, rejected };
};

/**
 * Parses several sources into one list, in the order given.
 *
 * @param {Array<{ source: TaskSource, input: unknown }>} inputs
 * @returns {ParsedTodos}
 */
export const mergeSources = (inputs) =>
  inputs.reduce(
    (accumulated, { source, input }) => {
      const parsed = parseTodos(input, source);
      return {
        todos: [...accumulated.todos, ...parsed.todos],
        rejected: accumulated.rejected + parsed.rejected,
      };
    },
    /** @type {ParsedTodos} */ ({ todos: [], rejected: 0 })
  );
