import TodoList from '../components/TodoList.jsx';
import { importedTasks } from '../data/importedTasks.js';

export default function ImportedTasks() {
  return (
    <section className="panel">
      <h2 className="panel__name">Imported</h2>
      <TodoList todos={importedTasks} />
    </section>
  );
}
