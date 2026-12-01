// Shared, read-only task list.
// Contract: `todos` is an array of { id, title, completed }.
const TodoList = ({ todos }) => (
  <ul className="todo-list">
    {todos.map((todo) => (
      <li key={todo.id} data-completed={String(Boolean(todo.completed))}>
        <span>{todo.title}</span>
        <span className="badge" data-completed={String(Boolean(todo.completed))}>
          {todo.completed ? 'Done' : 'Open'}
        </span>
      </li>
    ))}
  </ul>
);

export default TodoList;
