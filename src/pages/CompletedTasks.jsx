import TodoList from '../components/TodoList.jsx';
import { completedTasksFeed } from '../data/completedTasksFeed.js';

export default function CompletedTasks() {
  return (
    <section className="panel">
      <h2 className="panel__name">Completed</h2>
      <TodoList todos={completedTasksFeed} />
    </section>
  );
}
