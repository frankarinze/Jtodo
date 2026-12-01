import TodoList from '../components/TodoList.jsx';
import { dashboardTasks } from '../data/dashboardTasks.js';

const Dashboard = () => (
  <section className="panel">
    <h2 className="panel__name">Dashboard</h2>
    <TodoList todos={dashboardTasks} />
  </section>
);

export default Dashboard;
