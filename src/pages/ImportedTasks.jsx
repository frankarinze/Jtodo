import TodoList from '../components/TodoList.jsx';
import { importedTasks } from '../data/importedTasks.js';

const ImportedTasks = () => (
  <section className="panel">
    <h2 className="panel__name">Imported</h2>
    <TodoList todos={importedTasks} />
  </section>
);

export default ImportedTasks;
