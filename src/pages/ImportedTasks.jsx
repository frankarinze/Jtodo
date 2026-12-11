import { useEffect } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadImportedTasks } from '../data/importedTasks.js';

/* ══ CURRENT ═══════════════════════════════════════════════════════════════
   The slow one: 1.4s. Open it and switch away before it resolves, and its
   payload lands on whichever screen you switched to. That is the stale
   view-switch bug, and nothing about it looks wrong in this file — which is
   the point. The missing cleanup is the bug.

   Phase 3 replaces this block.
   ═════════════════════════════════════════════════════════════════════════ */

const ImportedTasks = () => {
  const { tasks, ingest, toggle } = useTaskStore();

  useEffect(() => {
    loadImportedTasks().then((payload) => ingest(payload.tasks));
  }, []);

  return (
    <section className="panel">
      <h2 className="panel__name">Imported</h2>
      <TodoList todos={tasks} onToggle={toggle} />
    </section>
  );
};

export default ImportedTasks;

/* ══ END CURRENT ══════════════════════════════════════════════════════════ */

/* ══ PHASE 3 FIX ═══════════════════════════════════════════════════════════
   To enable: swap the imports, delete CURRENT, uncomment below with ⌘/.

   This screen is where the envelope lives — the payload is { tasks: [...] },
   not an array. The old code reached into `payload.tasks` here, at the call
   site; now it hands the whole thing to parseTodos, which knows both shapes.
   One less place to get it wrong when a fourth source shows up.

   Of its six records, two are unreadable: one has no title, one says
   `done: 'yes'`. They show up as "2 record(s) rejected" instead of
   disappearing.
   ═════════════════════════════════════════════════════════════════════════ */

// import { useCallback } from 'react';
// import TodoList from '../components/TodoList.jsx';
// import { useTaskStore } from '../state/taskStore.jsx';
// import { useSourceLoad } from '../state/useSourceLoad.js';
// import { parseTodos } from '../utils/parseTodos.js';
// import { loadImportedTasks } from '../data/importedTasks.js';
//
// const ImportedTasks = () => {
//   const { todos, rejected, toggle } = useTaskStore();
//
//   const read = useCallback(
//     /** @param {{ delay?: number }} [options] */
//     async (options) => parseTodos(await loadImportedTasks(options), 'imported'),
//     [],
//   );
//
//   useSourceLoad('imported', read);
//
//   return (
//     <section className="panel">
//       <h2 className="panel__name">Imported</h2>
//       <TodoList todos={todos} onToggle={toggle} />
//       {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
//     </section>
//   );
// };
//
// export default ImportedTasks;
