# Recording guide — the races behind one shared task list

Target length **20–22 minutes**. Four phases, three judgment calls, nothing else.
Turn Cursor's AI features **off** before you hit record and say so once, on camera.

Two branches:

- `main` — the app as it is today, with all three bugs live. **Record from here.**
- `solution/complete` — the finished result. Safety net only; do not open it on camera.

Before recording: `npm install`, `npm run dev`, confirm <http://localhost:5173> loads the
Dashboard, open the browser console, and keep this guide on a second screen.

---

## What the starting state contains

Every screen reads its source through a simulated delay. The delays are what make the
races reproducible, so know them:

| Source | Loader | Delay | Shape |
| --- | --- | --- | --- |
| Dashboard | `loadDashboardTasks` | 120 ms | `[{ id, title, completed }]` |
| Completed | `loadCompletedTasks` | 250 ms | `[{ id, title, isCompleted }]` |
| Imported | `loadImportedTasks` | 1.4 s | `{ tasks: [{ _id, text, done: "true" }] }` |
| Dashboard **Sync** button | both of the above | 3.5 s | — |

Imported and Sync are deliberately slow — that's the window you click into on camera.

Dashboard is an "all tasks" screen: it loads **our** tasks and the **imported** ones
together. Their IDs come from separate auto-increment columns, so they overlap:

| ID | Our record | Their record |
| --- | --- | --- |
| 101 | Buy fabric for the next collection (open) | Confirm measurements with atelier (done) |
| 103 | Confirm client measurements (done) | Confirm client measurements (`done: "false"`) |

All three screens write into one store, `src/state/taskStore.jsx`, and rows can be ticked
off in place.

---

## Opening — 1 min

Say what the app is and what you are hunting: three async sources behind one shared
`TodoList`, and nothing in the code deciding **which payload is allowed to win**. Say the
three failures you expect and that none of them throws.

## Phase 1 — Audit and reproduction (6 min)

Open `src/state/taskStore.jsx` first. Read the two lines that cause everything:

```js
const ingest = (records) => setTasks(normalize(records));   // last writer wins
byId.set(id, { ... });                                      // de-duplicates on a raw id
```

Then reproduce each one in the browser. Keep the console open the whole time — the point
is that it stays empty.

**1. A toggle is lost.** On Dashboard, click **Sync**, then — you have about 3.5
seconds — untick *Prepare invoice*. Wait. The row ticks itself back to Done. The user's
change is gone, no error.

**2. A dead screen's payload lands on the live one.** On Dashboard, click **Sync**, then
switch to **Completed** before it resolves (again, about 3.5 seconds of room). Completed
draws its three rows at 250 ms; once Sync resolves, Dashboard's payload replaces them. You
are now looking at Dashboard's rows under the **Completed** header. Point out the
tab-to-tab version is the same bug: click **Imported**, then within ~1.4 s click
**Completed** before Imported's read resolves — same overwrite, no Sync needed.

**3. A record is silently replaced.** Reload Dashboard and count. Nine records go in
(three ours, six theirs) and **seven rows** come out. *Buy fabric for the next collection*
is nowhere — their 101 overwrote ours. Note the blank row (record `_id: 106` has no text),
and look closely at two rows that say **Done but aren't styled as done** — *Confirm client
measurements* (`done: "false"`) and *Reorder thread* (`done: "yes"`). Neither string equals
the literal `"true"` the styling checks for, but both are non-empty — so JavaScript treats
them as truthy. The checkbox, the label text, and the badge colour each read that same bad
value differently, and all three disagree on the same row. Say the line out loud: **the
console is clean for all three bugs.**

## Phase 2 — The three decisions (3 min)

State each decision and the reason. Do not implement yet.

**Call 1 — the lost update.** Fence by request epoch, or track per-task dirty state?
Epoch fencing alone would discard the whole payload including rows the user never touched.
**Decision:** mark the toggled key dirty and reconcile — incoming rows win on everything
except a completion the user changed here.

**Call 2 — the stale screen.** Effect cleanup, or a token checked at the commit point?
Cleanup handles unmount; it does not help when the same screen fires a second read.
**Decision:** both. Cleanup cancels on unmount, and a monotonic request id plus the active
view are checked at the moment of commit.

**Call 3 — the colliding IDs (depends on 1 and 2).** Namespace by source, or merge to one
canonical record? 101 is two unrelated tasks from two auto-increment columns, so merging
them would lose data.
**Decision:** namespace — `dashboard:101` and `imported:101`. Keep `sourceId` so a real
cross-source match stays possible later.

## Phase 3 — The refactor, AI off (6 min)

Four files, in this order:

1. **`src/utils/parseTodos.js`** — the canonical `Todo` (`key`, `source`, `sourceId`,
   `title`, `completed`), `parseTodos(input, source)`, and `mergeSources`. Say the policy
   as you write it: array or `{ tasks }` only; no usable ID or no title → dropped;
   missing completion → `false`; `"true"`/`"false"` convert; anything else like `"yes"`
   is **rejected, not guessed**, and counted.
2. **`src/state/taskStore.jsx`** — `beginLoad(view)` returns `{ id, view }` and clears the
   list when the screen changes; `commit(token, parsed)` refuses a token that is not the
   newest read for the active view; `toggle(key)` marks the key dirty; `reconcile` holds
   dirty completions and lets everything else through.
3. **`src/state/useSourceLoad.js`** — one hook every screen uses: begin, read, bail if
   cancelled, commit, and return the cancel function as effect cleanup.
4. **`src/components/TodoList.jsx`** — keys on `todo.key`, takes `onToggle(key)`, and
   gets a real props type. It never sees `_id`, `text`, `done` or `isCompleted`.

Then the three pages, which become four lines each.

Back in the browser, re-run all three reproductions from Phase 1 and show them fixed:
the toggle holds through Sync, Completed stays Completed, and Dashboard now renders
**seven rows with both 101s present** and reports `2 record(s) rejected.`

## Phase 4 — Verification (4 min)

```bash
npx tsc --noEmit
```

Clean, `strict`, no `any`. Now show what the contract buys you: temporarily pass the raw
envelope, `<TodoList todos={importedTasks} />`, and run it again —

```
error TS2740: Type '{ tasks: ... }' is missing the following properties from type 'Todo[]'
```

Undo that. The bad call site is caught at compile time, not at runtime.

```bash
npm test
```

**17 passing.** Walk the three files briefly:

- `src/utils/parseTodos.test.js` — the drop policy, and that two sources numbering a task
  101 produce two keys and two records.
- `src/__tests__/races.test.jsx` — fake timers. A toggle during a 900 ms Sync survives
  while untouched rows still take the payload; a read orphaned by a screen switch never
  lands; colliding IDs keep separate state.
- `src/__tests__/callers.test.jsx` — the regression proof: exact titles, order and
  completion for each screen.

Say the before/after plainly: **the three race assertions fail on `main` as assertion
failures — not exceptions.** Nothing crashed before the fix; the tests are the only thing
that noticed.

## Close — 1 min

One sentence per decision: dirty-state reconcile for the lost update, epoch plus active
view for the stale payload, source-namespaced identity for the collision. Then the
evidence: typecheck clean, 17 tests green, no title, order or legitimate completion
changed, and malformed records dropped by a stated policy and counted.

---

## Commands used on camera

```bash
npm run dev
```

```bash
npx tsc --noEmit
```

```bash
npm test
```
