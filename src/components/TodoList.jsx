/* ══ CURRENT ═══════════════════════════════════════════════════════════════
   Three things go wrong here, and none of them throws.

     · `key={todo.id}` — React keys on the raw id, so two sources numbering a
       task 101 fight over one row and leak each other's checkbox state.
     · `Boolean(todo.completed)` — the checkbox coerces, the `data-completed`
       attribute stringifies. On the string "false" that is `true` and
       `"false"`, so the tick and the badge disagree on the same row.
     · `aria-label={todo.title}` — two rows can carry the same title, so
       nothing on screen distinguishes them.

   Phase 3 replaces this block.
   ═════════════════════════════════════════════════════════════════════════ */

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

/* ══ END CURRENT ══════════════════════════════════════════════════════════ */

/* ══ PHASE 3 FIX ═══════════════════════════════════════════════════════════
   To enable: delete CURRENT above, then select the commented block below and
   press ⌘/.

   The component barely changes, and that is the point. It takes `todo.key`
   instead of `todo.id`, and `completed` is already a real boolean by the time
   it arrives, so there is nothing left to coerce — no `Boolean(...)`, no
   fallback, no decision about what a missing field means. All of that now
   happens once, in parseTodos. The prop type is what enforces it: a Todo
   either has a boolean, or it never got this far.

   The source label and the id in the aria-label are for us, not decoration —
   they are how the two 101s are told apart on camera and in the tests.
   ═════════════════════════════════════════════════════════════════════════ */

// /** @typedef {import('../utils/parseTodos.js').Todo} Todo */
//
// // Shared task list. Every screen renders through this.
// /** @param {{ todos: Todo[], onToggle: (key: string) => void }} props */
// const TodoList = ({ todos, onToggle }) => (
//   <ul className="todo-list">
//     {todos.map((todo) => (
//       <li key={todo.key} data-completed={String(todo.completed)}>
//         <input
//           type="checkbox"
//           checked={todo.completed}
//           onChange={() => onToggle(todo.key)}
//           aria-label={`${todo.title} (${todo.source})`}
//         />
//         <span>{todo.title}</span>
//         <span className="source">{todo.source}</span>
//         <span className="badge" data-completed={String(todo.completed)}>
//           {todo.completed ? 'Done' : 'Open'}
//         </span>
//       </li>
//     ))}
//   </ul>
// );
//
// export default TodoList;
