// Normalizes raw records from our three sources into the one shape TodoList
// renders. Each source spells its fields differently, so this is the single
// place that knows about those differences.
//
// Every todo carries a key of the form "source:id", so two sources that
// happen to reuse the same number never collapse into one row.

/**
 * @typedef {'dashboard' | 'completed' | 'imported'} TaskSource
 *
 * @typedef {Object} Todo
 * @property {string} key
 * @property {TaskSource} source
 * @property {string} sourceId
 * @property {string} title
 * @property {boolean} completed
 *
 * @typedef {Object} ParsedTodos
 * @property {Todo[]} todos
 * @property {number} rejected
 */

// A payload is either a bare array or an envelope { tasks: [...] }.
/** @param {unknown} input @returns {unknown[] | null} */
const toRecordArray = (input) => {
  if (Array.isArray(input)) return input;
  if (input !== null && typeof input === 'object' && 'tasks' in input) {
    const { tasks } = input;
    if (Array.isArray(tasks)) return tasks;
  }
  return null;
};

/** @param {unknown} value @returns {string | null} */
const toId = (value) => {
  if (typeof value === 'string' && value.length > 0) return value;
  if (typeof value === 'number') return String(value);
  return null;
};

/** @param {unknown} value @returns {string | null} */
const toTitle = (value) => {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed === '' ? null : trimmed;
};

// Completion is the field that bites you. A boolean passes through,
// "true"/"false" convert, missing reads as open. Anything else — "yes", "1",
// "Y" — returns null and the caller drops the whole record. We never guess a
// value we cannot read, because guessing is exactly how a row ends up showing
// one thing and behaving as another.
/** @param {unknown} value @returns {boolean | null} */
const toCompleted = (value) => {
  if (value === undefined || value === null) return false;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  return null;
};

/** @param {unknown} raw @param {TaskSource} source @returns {Todo | null} */
const toTodo = (raw, source) => {
  if (raw === null || typeof raw !== 'object') return null;

  // Read it as a bag of optional fields — every source names them differently.
  const record = /** @type {Record<string, unknown>} */ (raw);

  const id = toId(record.id ?? record._id);
  const title = toTitle(record.title ?? record.text);
  const completed = toCompleted(record.completed ?? record.done ?? record.isCompleted);

  if (id === null || title === null || completed === null) return null;

  return { key: `${source}:${id}`, source, sourceId: id, title, completed };
};

/**
 * Parse one source's payload. Records we cannot read are counted, not guessed.
 * @param {unknown} input
 * @param {TaskSource} source
 * @returns {ParsedTodos}
 */
export const parseTodos = (input, source) => {
  const records = toRecordArray(input);
  if (records === null) return { todos: [], rejected: 0 };

  /** @type {Todo[]} */
  const todos = [];
  let rejected = 0;

  for (const record of records) {
    const todo = toTodo(record, source);
    if (todo === null) rejected += 1;
    else todos.push(todo);
  }

  return { todos, rejected };
};

/**
 * Dashboard shows our own records next to the imported ones, so it parses
 * several payloads and keeps every row from each.
 * @param {{ source: TaskSource, input: unknown }[]} inputs
 * @returns {ParsedTodos}
 */
export const mergeSources = (inputs) => {
  /** @type {Todo[]} */
  const todos = [];
  let rejected = 0;

  for (const { source, input } of inputs) {
    const parsed = parseTodos(input, source);
    todos.push(...parsed.todos);
    rejected += parsed.rejected;
  }

  return { todos, rejected };
};
