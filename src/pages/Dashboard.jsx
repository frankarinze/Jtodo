import { useEffect, useState } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadDashboardTasks } from '../data/dashboardTasks.js';
import { loadImportedTasks } from '../data/importedTasks.js';

/* ══ CURRENT ═══════════════════════════════════════════════════════════════
   The effect has no cleanup and the `.then` has no guard, so:

     · Sync takes 3.5s. Toggle a row inside that window and the payload
       lands on top of it. The tick flips back on its own.
     · Leave the screen mid-read and the read keeps going. It commits to
       whatever screen is showing when it resolves.

   Both are reproduced in the browser in Phase 1. Phase 3 replaces this.
   ═════════════════════════════════════════════════════════════════════════ */

// "All tasks": this screen shows our own tasks plus anything carried over
// from the system we migrated from.
const Dashboard = () => {
  const { tasks, ingest, toggle } = useTaskStore();
  const [syncing, setSyncing] = useState(false);

  const load = ({ delay } = {}) => {
    setSyncing(true);
    Promise.all([
      loadDashboardTasks(delay ? { delay } : undefined),
      loadImportedTasks(delay ? { delay } : undefined),
    ]).then(([own, imported]) => {
      ingest([...own, ...imported.tasks]);
      setSyncing(false);
    });
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <section className="panel">
      <h2 className="panel__name">Dashboard</h2>
      <button type="button" onClick={() => load({ delay: 3500 })} disabled={syncing}>
        {syncing ? 'Syncing…' : 'Sync'}
      </button>
      <TodoList todos={tasks} onToggle={toggle} />
    </section>
  );
};

export default Dashboard;

/* ══ END CURRENT ══════════════════════════════════════════════════════════ */

/* ══ PHASE 3 FIX ═══════════════════════════════════════════════════════════
   To enable: swap the import block at the top of the file for the one in the
   comment below, delete CURRENT, then uncomment the rest with ⌘/.

   What changed, and why it is this small:

     · The whole load/effect/cleanup dance is gone. `useSourceLoad` owns it,
       which is how all three screens get the same guarantee instead of three
       chances to forget the same thing.
     · `mergeSources` keeps our 101 and their 101 as two rows, because each
       payload is parsed under its own source name.
     · `rejected` is rendered. The records we refuse to guess at are now
       visible — that is the difference between dropping data silently and
       dropping it on purpose.

   Note that this screen no longer touches an id, a delay token, or a
   setState. It says which view it is and how to read its data.
   ═════════════════════════════════════════════════════════════════════════ */

// import { useCallback } from 'react';
// import TodoList from '../components/TodoList.jsx';
// import { useTaskStore } from '../state/taskStore.jsx';
// import { useSourceLoad } from '../state/useSourceLoad.js';
// import { mergeSources } from '../utils/parseTodos.js';
// import { loadDashboardTasks } from '../data/dashboardTasks.js';
// import { loadImportedTasks } from '../data/importedTasks.js';
//
// // "All tasks": our own records next to the ones carried over from the system
// // we migrated from. Both number their tasks from their own column, so this is
// // the screen where the two 101s meet.
// const Dashboard = () => {
//   const { todos, rejected, toggle } = useTaskStore();
//
//   const read = useCallback(
//     /** @param {{ delay?: number }} [options] */
//     async (options) => {
//       const [own, imported] = await Promise.all([
//         loadDashboardTasks(options),
//         loadImportedTasks(options),
//       ]);
//
//       return mergeSources([
//         { source: 'dashboard', input: own },
//         { source: 'imported', input: imported },
//       ]);
//     },
//     [],
//   );
//
//   const { pending, reload } = useSourceLoad('dashboard', read);
//
//   return (
//     <section className="panel">
//       <h2 className="panel__name">Dashboard</h2>
//       <button type="button" onClick={() => reload({ delay: 3500 })} disabled={pending}>
//         {pending ? 'Syncing…' : 'Sync'}
//       </button>
//       <TodoList todos={todos} onToggle={toggle} />
//       {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
//     </section>
//   );
// };
//
// export default Dashboard;
