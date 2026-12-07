import { useCallback } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { useSourceLoad } from '../state/useSourceLoad.js';
import { parseTodos } from '../utils/parseTodos.js';
import { loadCompletedTasks } from '../data/completedTasksFeed.js';

const CompletedTasks = () => {
  const { todos, rejected, toggle } = useTaskStore();

  /** @type {(options?: { delay?: number }) => Promise<import('../utils/parseTodos.js').ParsedTodos>} */
  const read = useCallback(
    async (options) => parseTodos(await loadCompletedTasks(options), 'completed'),
    []
  );

  useSourceLoad('completed', read);

  return (
    <section className="panel">
      <h2 className="panel__name">Completed</h2>
      <TodoList todos={todos} onToggle={toggle} />
      {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
    </section>
  );
};

export default CompletedTasks;
