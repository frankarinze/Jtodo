# Recording guide — repairing the TodoList props contract

Target length: 20–25 minutes. Turn Cursor AI features off before you start.

Two branches:

- `main` — the app as it exists today, with the broken contract. **Record from here.**
- `solution/complete` — the finished result. Safety net only; do not open it on camera.

Before you hit record: `npm install`, `npm run dev`, confirm http://localhost:5173 loads,
then close the terminal tabs you do not need. Keep this guide on a second screen.

---

## Opening — 1 min

Say what the app is: a read-only task list with three screens — Dashboard, Completed,
Imported — all rendering through one shared `TodoList`. Say what you are investigating:
whether every caller passes the shape that component actually expects.

## Phase 1 — Investigation (4 min)

Open `src/components/TodoList.jsx`. Read the contract out loud: it maps `todos`, keys on
`todo.id`, prints `todo.title`, branches on `todo.completed`.

Now open each caller and note what it really sends:

| Caller | File | Shape it passes |
| --- | --- | --- |
| Dashboard | `src/data/dashboardTasks.js` | `[{ id, title, completed }]` |
| Completed | `src/data/completedTasksFeed.js` | `[{ id, title, isCompleted }]` |
| Imported | `src/data/importedTasks.js` | `{ tasks: [{ _id, text, done: "true" }] }` |

Point out that only one of the three matches the contract, and that `done` is a *string*.

## Phase 2 — Reproduction (3 min)

In the browser, click through the tabs:

- **Dashboard** — correct.
- **Completed** — every row says OPEN, including two that are finished. Nothing errors.
  This is the dangerous one: wrong information, silently.
- **Imported** — blank screen. Open the console: `TypeError: todos.map is not a function`.

Say the diagnosis: `TodoList` has no contract anyone is forced to honour, so one caller
crashes and one lies.

## Phase 3 — Approach A: parse at the parent (5 min)

Create `src/utils/parseTodos.js`. Write the typedef first, then the function. The policy,
say it out loud as you write it:

1. Top level must be an array or `{ tasks: [...] }`, otherwise return an empty list.
2. A record with no usable `id` or no non-empty title is skipped.
3. Missing completion status means `false`.
4. `"true"` / `"false"` convert; anything ambiguous like `"yes"` rejects the record
   rather than being guessed at.
5. Return `rejected` so the caller can see what was dropped.

Then wire the parents, one line each:

```js
const { todos } = parseTodos(dashboardTasks);
return <TodoList todos={todos} />;
```

Do Dashboard, Completed, Imported. Add `{rejected > 0 && ...}` on Imported only.
Back in the browser: Completed now shows DONE correctly, Imported renders three rows
and reports 2 rejected. Say which two and why (no title; `done: "yes"`).

## Phase 4 — Approach B: parse inside the component (4 min)

Create `src/components/TodoListWithParser.jsx` taking `{ data }` and calling the same
parser itself. Add `src/pages/ImportedTasksB.jsx` passing the raw import, and a fourth
tab in `App.jsx`. Show both Imported tabs rendering identically.

## Phase 5 — Verification (4 min)

Add `tsconfig.json` with `allowJs`, `checkJs`, `strict`, `noEmit`, `jsx: react-jsx`, and
give `TodoList` its JSDoc props type:

```js
/** @param {{ todos: import('../utils/parseTodos.js').Todo[] }} props */
```

Run `npx tsc --noEmit`. It passes. Now demonstrate what the contract buys you: temporarily
change `ImportedTasks` back to `<TodoList todos={importedTasks} />` and run it again —

```
error TS2740: Type '{ tasks: ... }' is missing the following properties from type 'Todo[]'
```

Undo that. That error is the whole point: the call site is now checked at compile time.

Then the tests. `src/utils/parseTodos.test.js` covers the fixtures in
`src/data/fixtures.js` — standard array, legacy envelope, missing completion, missing
title, `"yes"`, unrecognised top level. `src/__tests__/callers.test.jsx` is the regression
proof: it asserts the exact titles, order and completion state each screen renders, and
that both approaches produce identical output. `npm test` — 10 passing.

## Phase 6 — Decision (2 min)

Choose **Approach A**, parsing at the parent/data boundary, and justify it with what is
on screen:

- `TodoList` never learns about `_id`, `text`, `done` or `isCompleted`; the parser does.
- The typed props catch a bad call site at compile time. Approach B takes `unknown`, so
  it cannot — it has to discover the problem at runtime instead.
- Each parent owns its own data source, which is where the format difference actually
  comes from. A new source means a new branch in the parser, not a new prop shape.
- Approach B is the better choice only where a component is handed data it cannot control
  — a plugin boundary, or an untyped third-party payload. That is not this app.

Say what the tests proved: no existing screen changed its titles or order; Completed's
completion state was repaired; Imported stopped crashing; malformed records are dropped
by a stated policy and counted, not silently swallowed.

## Epilogue — 1 min

Recap: one shared component, one contract, one parser, four files changed, and the
evidence — strict typecheck green, 10 tests green, every caller still rendering.

---

## Commands used on camera

```bash
npm run dev
npx tsc --noEmit
npm test
```
