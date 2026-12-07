// Shared task list. Every screen renders through this.
const TodoList = ({ todos, onToggle }) => (
  <ul className="todo-list">
    {todos.map((todo) => (
      <li key={todo.id} data-completed={String(todo.completed)}>
        <input
          type="checkbox"
          checked={Boolean(todo.completed)}
          onChange={() => onToggle(todo.id)}
          aria-label={todo.title}
        />
        <span>{todo.title}</span>
        <span className="badge" data-completed={String(todo.completed)}>
          {todo.completed ? 'Done' : 'Open'}
        </span>
      </li>
    ))}
  </ul>
);

export default TodoList;
