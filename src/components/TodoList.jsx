// Shared, read-only task list.
// Approach A: it only ever receives canonical todos, so it knows nothing
// about _id, text or done.
/** @param {{ todos: import('../utils/parseTodos.js').Todo[] }} props */
const TodoList = ({ todos }) => (
  <ul className="todo-list">
    {todos.map((todo) => (
      <li key={todo.id} data-completed={String(todo.completed)}>
        <span>{todo.title}</span>
        <span className="badge" data-completed={String(todo.completed)}>
          {todo.completed ? 'Done' : 'Open'}
        </span>
      </li>
    ))}
  </ul>
);

export default TodoList;
