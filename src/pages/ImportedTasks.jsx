import TodoList from '../components/TodoList.jsx';
import { parseTodos } from '../utils/parseTodos.js';
import { importedTasks } from '../data/importedTasks.js';

const ImportedTasks = () => {
  const { todos, rejected } = parseTodos(importedTasks);

  return (
    <section className="panel">
      <h2 className="panel__name">Imported</h2>
      <TodoList todos={todos} />
      {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
    </section>
  );
};

export default ImportedTasks;
