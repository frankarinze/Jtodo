/**
 * Shared task list. It only ever receives canonical todos, so it knows nothing
 * about `_id`, `text`, `done` or `isCompleted`, and it keys on an identity that
 * is already unique across sources.
 *
 * @param {{
 *   todos: import('../utils/parseTodos.js').Todo[],
 *   onToggle: (key: string) => void,
 * }} props
 */
const TodoList = ({ todos, onToggle }) => (
  <ul className="todo-list">
    {todos.map((todo) => (
      <li key={todo.key} data-completed={String(todo.completed)}>
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.key)}
          aria-label={`${todo.title} (${todo.source})`}
        />
        <span>{todo.title}</span>
        <span className="source">{todo.source}</span>
        <span className="badge" data-completed={String(todo.completed)}>
          {todo.completed ? 'Done' : 'Open'}
        </span>
      </li>
    ))}
  </ul>
);

export default TodoList;
