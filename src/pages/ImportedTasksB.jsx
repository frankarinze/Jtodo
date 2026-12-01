import TodoListWithParser from '../components/TodoListWithParser.jsx';
import { importedTasks } from '../data/importedTasks.js';

/** Same screen, Approach B: raw data straight into the shared component. */
export default function ImportedTasksB() {
  return (
    <section className="panel">
      <h2 className="panel__name">Imported — approach B</h2>
      <TodoListWithParser data={importedTasks} />
    </section>
  );
}
