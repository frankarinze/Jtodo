import TodoList from '../components/TodoList.jsx';
import { parseTodos } from '../utils/parseTodos.js';
import { completedTasksFeed } from '../data/completedTasksFeed.js';

export default function CompletedTasks() {
  const { todos } = parseTodos(completedTasksFeed);

  return (
    <section className="panel">
      <h2 className="panel__name">Completed</h2>
      <TodoList todos={todos} />
    </section>
  );
}
