import { useEffect, useState } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadDashboardTasks } from '../data/dashboardTasks.js';
import { loadImportedTasks } from '../data/importedTasks.js';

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
