import TodoList from '../components/TodoList.jsx';
import { completedTasksFeed } from '../data/completedTasksFeed.js';

const CompletedTasks = () => (
  <section className="panel">
    <h2 className="panel__name">Completed</h2>
    <TodoList todos={completedTasksFeed} />
  </section>
);

export default CompletedTasks;
