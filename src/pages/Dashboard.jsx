import { useCallback } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { useSourceLoad } from '../state/useSourceLoad.js';
import { mergeSources } from '../utils/parseTodos.js';
import { loadDashboardTasks } from '../data/dashboardTasks.js';
import { loadImportedTasks } from '../data/importedTasks.js';

// "All tasks": our own tasks plus anything carried over from the old system.
// Both number a task 101, so this is the screen where identity matters.
const Dashboard = () => {
  const { todos, rejected, toggle } = useTaskStore();

  /** @type {(options?: { delay?: number }) => Promise<import('../utils/parseTodos.js').ParsedTodos>} */
  const read = useCallback(async (options) => {
    const [own, imported] = await Promise.all([
      loadDashboardTasks(options),
      loadImportedTasks(options),
    ]);

    return mergeSources([
      { source: 'dashboard', input: own },
      { source: 'imported', input: imported },
    ]);
  }, []);

  const { pending, reload } = useSourceLoad('dashboard', read);

  return (
    <section className="panel">
      <h2 className="panel__name">Dashboard</h2>
      <button type="button" onClick={() => reload({ delay: 3500 })} disabled={pending}>
        {pending ? 'Syncing…' : 'Sync'}
      </button>
      <TodoList todos={todos} onToggle={toggle} />
      {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
    </section>
  );
};

export default Dashboard;
