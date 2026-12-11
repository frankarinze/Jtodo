import { createContext, useContext, useState } from 'react';

// One store behind all three screens: whichever screen is mounted loads its
// source and writes the result in here.
const TaskStoreContext = createContext(null);

/* ══ CURRENT ═══════════════════════════════════════════════════════════════
   Two lines in this block cause all three silent failures:

     · `byId.set(id, …)` — keyed on the raw id, so when two sources number a
       task the same, the later one silently overwrites the earlier one.
     · `ingest` — an unconditional setTasks. It has no idea whether the
       payload it is holding is still wanted, so a slow read overwrites a
       fresh toggle, and a read left behind by a screen switch lands on
       whichever screen happens to be showing when it resolves.

   Phase 3 deletes everything down to END CURRENT.
   ═════════════════════════════════════════════════════════════════════════ */

// Flattens whatever a source sends into something TodoList can render.
// Keys differ per source, so read all the spellings; de-duplicate by id so a
// row never appears twice.
const normalize = (records) => {
  const byId = new Map();

  records.forEach((record) => {
    const id = String(record.id ?? record._id);
    byId.set(id, {
      id,
      title: record.title ?? record.text,
      completed: record.completed ?? record.done ?? record.isCompleted ?? false,
    });
  });

  return [...byId.values()];
};

export const TaskStoreProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);

  // Called by a screen once its payload arrives.
  const ingest = (records) => setTasks(normalize(records));

  const toggle = (id) =>
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );

  return (
    <TaskStoreContext.Provider value={{ tasks, ingest, toggle }}>
      {children}
    </TaskStoreContext.Provider>
  );
};

export const useTaskStore = () => {
  const store = useContext(TaskStoreContext);
  if (!store) throw new Error('useTaskStore must be used inside TaskStoreProvider');
  return store;
};

/* ══ END CURRENT ══════════════════════════════════════════════════════════ */

/* ══ PHASE 3 FIX ═══════════════════════════════════════════════════════════
   To enable: delete CURRENT above, then select from the first commented line
   below to the last one and press ⌘/ to uncomment.

   Two decisions live in here.

   1. A commit boundary instead of a setter. `ingest` let any caller write at
      any time. `beginLoad` hands the caller a token, and `commit` refuses it
      unless it is still the newest request AND still the screen on display.
      A late payload is dropped at the point where it tries to land — the only
      place that knows whether it is still wanted.

   2. Per-row reconciliation instead of an epoch that discards the batch.
      `dirtyRef` records the rows the user has touched. `reconcile` keeps the
      user's value on those, and takes the source's on every other row — so a
      sync that lands mid-toggle still updates the other six tasks. Fencing
      the whole batch would have been less code, and would have thrown away
      five rows of good data to protect one.
   ═════════════════════════════════════════════════════════════════════════ */

// import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
//
// /**
//  * @typedef {import('../utils/parseTodos.js').Todo} Todo
//  * @typedef {import('../utils/parseTodos.js').ParsedTodos} ParsedTodos
//  *
//  * What a screen gets from `beginLoad` and hands back to `commit`. It says
//  * which request this was, and which screen asked for it.
//  * @typedef {Object} LoadToken
//  * @property {number} id
//  * @property {string} view
//  *
//  * @typedef {Object} TaskStore
//  * @property {Todo[]} todos
//  * @property {number} rejected
//  * @property {(view: string) => LoadToken} beginLoad
//  * @property {(token: LoadToken, parsed: ParsedTodos) => boolean} commit
//  * @property {(key: string) => void} toggle
//  */
//
// const TaskStoreContext = createContext(/** @type {TaskStore | null} */ (null));
//
// /** @type {Todo[]} */
// const NO_TODOS = [];
//
// // Fold an arriving payload into the list on screen without overwriting a
// // row the user has toggled themselves.
// /**
//  * @param {Todo[]} previous
//  * @param {Todo[]} incoming
//  * @param {Set<string>} dirty
//  * @returns {Todo[]}
//  */
// const reconcile = (previous, incoming, dirty) => {
//   const heldByUser = /** @type {Map<string, boolean>} */ (new Map());
//
//   for (const todo of previous) {
//     if (dirty.has(todo.key)) heldByUser.set(todo.key, todo.completed);
//   }
//
//   return incoming.map((todo) => {
//     const held = heldByUser.get(todo.key);
//     // Untouched row: take what the source says.
//     if (held === undefined) return todo;
//     // The user moved this one. Their value wins.
//     return { ...todo, completed: held };
//   });
// };
//
// /** @param {{ children: import('react').ReactNode }} props */
// export const TaskStoreProvider = ({ children }) => {
//   const [todos, setTodos] = useState(NO_TODOS);
//   const [rejected, setRejected] = useState(0);
//
//   // Monotonic. Every load bumps it; every commit has to still match it.
//   const requestRef = useRef(0);
//   // The screen on display. A commit for any other view belongs to a screen
//   // the user has already left.
//   const activeViewRef = useRef(/** @type {string | null} */ (null));
//   // Keys the user has toggled by hand.
//   const dirtyRef = useRef(/** @type {Set<string>} */ (new Set()));
//
//   const beginLoad = useCallback(
//     /** @param {string} view @returns {LoadToken} */
//     (view) => {
//       if (activeViewRef.current !== view) {
//         // The user has switched screens. Clear, so the previous screen's
//         // rows are not left under the new screen's heading while it loads.
//         setTodos(NO_TODOS);
//         setRejected(0);
//       }
//
//       activeViewRef.current = view;
//       requestRef.current += 1;
//       return { id: requestRef.current, view };
//     },
//     [],
//   );
//
//   const commit = useCallback(
//     /** @param {LoadToken} token @param {ParsedTodos} parsed @returns {boolean} */
//     (token, parsed) => {
//       // The fence. If either check fails, this payload is stale and never
//       // reaches state at all.
//       if (token.id !== requestRef.current) return false;
//       if (token.view !== activeViewRef.current) return false;
//
//       setTodos((previous) => reconcile(previous, parsed.todos, dirtyRef.current));
//       setRejected(parsed.rejected);
//       return true;
//     },
//     [],
//   );
//
//   const toggle = useCallback(
//     /** @param {string} key */
//     (key) => {
//       // Mark it as the user's, so reconcile holds this value through the
//       // next payload that lands.
//       dirtyRef.current.add(key);
//
//       setTodos((previous) =>
//         previous.map((todo) =>
//           todo.key === key ? { ...todo, completed: !todo.completed } : todo,
//         ),
//       );
//     },
//     [],
//   );
//
//   const value = useMemo(
//     () => ({ todos, rejected, beginLoad, commit, toggle }),
//     [todos, rejected, beginLoad, commit, toggle],
//   );
//
//   return <TaskStoreContext.Provider value={value}>{children}</TaskStoreContext.Provider>;
// };
//
// /** @returns {TaskStore} */
// export const useTaskStore = () => {
//   const store = useContext(TaskStoreContext);
//   if (store === null) throw new Error('useTaskStore must be used inside TaskStoreProvider');
//   return store;
// };
