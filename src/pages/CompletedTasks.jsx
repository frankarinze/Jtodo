import { useEffect } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { loadCompletedTasks } from '../data/completedTasksFeed.js';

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
