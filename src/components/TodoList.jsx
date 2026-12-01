/**
 * Shared, read-only task list.
 *
 * Contract (as originally written): `todos` is an array of records with
 * `id`, `title` and `completed`.
 */
export default function TodoList({ todos }) {
  return (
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
}
