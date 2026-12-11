import { useEffect } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadCompletedTasks } from '../data/completedTasksFeed.js';

/* ══ CURRENT ═══════════════════════════════════════════════════════════════
   This screen reads in 250ms, so it is almost always the one that wins the
   race — and therefore the one you see Imported's 1.4s payload land on.
   Phase 3 replaces this block.
   ═════════════════════════════════════════════════════════════════════════ */

const CompletedTasks = () => {
  const { tasks, ingest, toggle } = useTaskStore();

  useEffect(() => {
    loadCompletedTasks().then((records) => ingest(records));
  }, []);

  return (
    <section className="panel">
      <h2 className="panel__name">Completed</h2>
      <TodoList todos={tasks} onToggle={toggle} />
    </section>
  );
};

export default CompletedTasks;

/* ══ END CURRENT ══════════════════════════════════════════════════════════ */

/* ══ PHASE 3 FIX ═══════════════════════════════════════════════════════════
   To enable: swap the imports, delete CURRENT, uncomment below with ⌘/.

   Same two lines of real work as the other two screens: name the view, say
   how to read the source. Note that this feed spells completion
   `isCompleted` — the screen does not know or care, because parseTodos reads
   all three spellings in one place.
   ═════════════════════════════════════════════════════════════════════════ */

// import { useCallback } from 'react';
// import TodoList from '../components/TodoList.jsx';
// import { useTaskStore } from '../state/taskStore.jsx';
// import { useSourceLoad } from '../state/useSourceLoad.js';
// import { parseTodos } from '../utils/parseTodos.js';
// import { loadCompletedTasks } from '../data/completedTasksFeed.js';
//
// const CompletedTasks = () => {
//   const { todos, rejected, toggle } = useTaskStore();
//
//   const read = useCallback(
//     /** @param {{ delay?: number }} [options] */
//     async (options) => parseTodos(await loadCompletedTasks(options), 'completed'),
//     [],
//   );
//
//   useSourceLoad('completed', read);
//
//   return (
//     <section className="panel">
//       <h2 className="panel__name">Completed</h2>
//       <TodoList todos={todos} onToggle={toggle} />
//       {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
//     </section>
//   );
// };
//
// export default CompletedTasks;
