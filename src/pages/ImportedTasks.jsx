import { useCallback } from 'react';
import TodoList from '../components/TodoList.jsx';
import { useTaskStore } from '../state/taskStore.jsx';
import { useSourceLoad } from '../state/useSourceLoad.js';
import { parseTodos } from '../utils/parseTodos.js';
import { loadImportedTasks } from '../data/importedTasks.js';

const ImportedTasks = () => {
  const { todos, rejected, toggle } = useTaskStore();

  /** @type {(options?: { delay?: number }) => Promise<import('../utils/parseTodos.js').ParsedTodos>} */
  const read = useCallback(
    async (options) => parseTodos(await loadImportedTasks(options), 'imported'),
    []
  );

  useSourceLoad('imported', read);

  return (
    <section className="panel">
      <h2 className="panel__name">Imported</h2>
      <TodoList todos={todos} onToggle={toggle} />
      {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
    </section>
  );
};

export default ImportedTasks;
