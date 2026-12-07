import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';

/**
 * @typedef {import('../utils/parseTodos.js').Todo} Todo
 * @typedef {import('../utils/parseTodos.js').ParsedTodos} ParsedTodos
 */

/**
 * Identifies one source read: which read it was, and which screen asked for it.
 *
 * @typedef {Object} LoadToken
 * @property {number} id
 * @property {string} view
 */

/**
 * @typedef {Object} TaskStore
 * @property {Todo[]} todos
 * @property {number} rejected
 * @property {(view: string) => LoadToken} beginLoad
 * @property {(token: LoadToken, parsed: ParsedTodos) => boolean} commit
 * @property {(key: string) => void} toggle
 */

const TaskStoreContext = createContext(/** @type {TaskStore | null} */ (null));

/**
 * Incoming rows win on everything except a completion the user has already
 * changed here: those stay as the user left them. Rows the user has not touched
 * still take the server's value, so one local toggle does not freeze the batch.
 *
 * @param {Todo[]} previous
 * @param {Todo[]} incoming
 * @param {Set<string>} dirty
 * @returns {Todo[]}
 */
const reconcile = (previous, incoming, dirty) => {
  /** @type {Map<string, boolean>} */
  const heldLocally = new Map();
  previous.forEach((todo) => {
    if (dirty.has(todo.key)) heldLocally.set(todo.key, todo.completed);
  });

  return incoming.map((todo) =>
    heldLocally.has(todo.key)
      ? { ...todo, completed: Boolean(heldLocally.get(todo.key)) }
      : todo
  );
};

/** @param {{ children: import('react').ReactNode }} props */
export const TaskStoreProvider = ({ children }) => {
  const [todos, setTodos] = useState(/** @type {Todo[]} */ ([]));
  const [rejected, setRejected] = useState(0);

  // Monotonic: every read gets a higher number than the one before it.
  const requestRef = useRef(0);
  const activeViewRef = useRef(/** @type {string | null} */ (null));
  // Keys whose completion the user has changed locally.
  const dirtyRef = useRef(/** @type {Set<string>} */ (new Set()));

  /** @type {(view: string) => LoadToken} */
  const beginLoad = useCallback((view) => {
    if (activeViewRef.current !== view) {
      // A different screen is asking now; do not leave the old rows on screen.
      setTodos([]);
      setRejected(0);
    }
    activeViewRef.current = view;
    requestRef.current += 1;
    return { id: requestRef.current, view };
  }, []);

  /**
   * The fence. A payload is applied only if it is still the newest read, and
   * only if the screen that asked for it is still the one on screen.
   *
   * @type {(token: LoadToken, parsed: ParsedTodos) => boolean}
   */
  const commit = useCallback((token, parsed) => {
    if (token.id !== requestRef.current) return false;
    if (token.view !== activeViewRef.current) return false;

    setTodos((previous) => reconcile(previous, parsed.todos, dirtyRef.current));
    setRejected(parsed.rejected);
    return true;
  }, []);

  /** @type {(key: string) => void} */
  const toggle = useCallback((key) => {
    dirtyRef.current.add(key);
    setTodos((previous) =>
      previous.map((todo) => (todo.key === key ? { ...todo, completed: !todo.completed } : todo))
    );
  }, []);

  const value = useMemo(
    () => ({ todos, rejected, beginLoad, commit, toggle }),
    [todos, rejected, beginLoad, commit, toggle]
  );

  return <TaskStoreContext.Provider value={value}>{children}</TaskStoreContext.Provider>;
};

export const useTaskStore = () => {
  const store = useContext(TaskStoreContext);
  if (!store) throw new Error('useTaskStore must be used inside TaskStoreProvider');
  return store;
};
