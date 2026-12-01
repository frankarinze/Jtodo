import { parseTodos } from '../utils/parseTodos.js';

// Approach B: the shared component takes raw data and parses it itself.
/** @param {{ data: any }} props */
const TodoListWithParser = ({ data }) => {
  const { todos, rejected } = parseTodos(data);

  return (
    <>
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
      {rejected > 0 && <p className="note">{rejected} record(s) rejected.</p>}
    </>
  );
};

export default TodoListWithParser;
