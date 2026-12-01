import TodoList from '../components/TodoList.jsx';
import { parseTodos } from '../utils/parseTodos.js';
import { dashboardTasks } from '../data/dashboardTasks.js';

const Dashboard = () => {
  const { todos } = parseTodos(dashboardTasks);

  return (
    <section className="panel">
      <h2 className="panel__name">Dashboard</h2>
      <TodoList todos={todos} />
    </section>
  );
};

export default Dashboard;
