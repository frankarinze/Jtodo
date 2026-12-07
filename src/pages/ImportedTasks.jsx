import { useEffect } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadImportedTasks } from '../data/importedTasks.js';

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
