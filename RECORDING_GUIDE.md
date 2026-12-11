# Recording guide — the races behind one shared task list

Target **20–22 minutes**. Four phases, three judgment calls, nothing else.

Turn WebStorm's AI features **off** before you hit record, and say so once, on camera.

## How the repo is set up for this

Everything is on `main`. The broken code is live, and the fix sits in the same files
directly underneath it, commented out, under a `PHASE 3 FIX` banner. You never switch
branches and you never paste a file — you delete a marked block and uncomment the one
below it.

| Marker | Means |
| --- | --- |
| `══ CURRENT ══` … `══ END CURRENT ══` | live, broken, delete this in Phase 3 |
| `══ PHASE 3 FIX ══` | the banner explains the decision; the commented code follows |
| `══ PHASE 4 ══` | a whole test file, commented out |

`⌘/` is WebStorm's **Code ▸ Comment with Line Comment**. Select a block, press it once,
the block uncomments. That is the only editing gesture the recording needs.

Three files are already live and complete, because nothing imports them yet:
`src/utils/parseTodos.js`, `src/state/useSourceLoad.js`, `src/data/fixtures.js`.
You read them on camera in Phase 2; they only become reachable in Phase 3.

`solution/complete` is the finished result. Safety net only — do not open it on camera.

**Before you record:** `npm install`, `npm run dev`, confirm the Dashboard loads, open
the browser console and leave it visible, and keep this guide on a second screen.

---

## The delays that make the races reproducible

Know these numbers; they are the entire timing of the demo.

| Source | Delay | Why |
| --- | --- | --- |
| `dashboardTasks` | 120 ms | fast, so the first paint feels instant |
| `completedTasksFeed` | 250 ms | fastest screen — usually wins the race |
| `importedTasks` | 1.4 s | slow enough to switch away mid-read |
| Dashboard **Sync** | 3.5 s | wide enough to move the cursor and click a row |

The 3.5 s Sync window is deliberate. It is the one thing you must not rush: click
**Sync**, then take your time moving to **Prepare invoice**.

---

# Phase 1 — Silent failure audit & reproduction

**≈ 6 min. No editing. Browser and reading only.**

### 1. Map the sources (WebStorm, ~2 min)

Open the three files in `src/data/` side by side and say what differs:

- `dashboardTasks.js` — `id`, `title`, `completed` as a **boolean**
- `completedTasksFeed.js` — same `id`, but completion is spelled **`isCompleted`**
- `importedTasks.js` — an **envelope** `{ tasks: [...] }`, `_id`, `text`, and `done` as a **string**

Then the line that matters. In `importedTasks.js`, point at the comment: those IDs come
from the old system's own auto-increment column. **Their 101 and our 101 are different
tasks that happen to share a number.** Say it out loud now — the whole third bug depends
on the audience having heard it.

Open `src/state/taskStore.jsx` and read the `CURRENT` banner. Name the two lines:

- `byId.set(id, …)` — keyed on the raw id, so the later writer wins
- `ingest` — an unconditional `setTasks`, with no idea whether its payload is still wanted

### 2. Show the collision (browser, ~1 min)

Load the Dashboard, let it settle, and count the rows. **Seven.** Remember that number.
Then look for "Buy fabric for the next collection".

It is not there. Our 101 was overwritten by their 101 on ingest. Nothing threw, and seven
rows looks entirely plausible — the only way to know a task is missing is to already know
what should have been there.

While you are on this screen, two more things to point at:

- **"Confirm client measurements"** — the checkbox is ticked and the badge says *Done*,
  but the row is not struck through. Its source value is the **string** `"false"`, which
  is truthy. The checkbox coerces it, the `data-completed` attribute stringifies it, and
  the same row now disagrees with itself in two places.
- **The blank row** — record 106 has no title at all, so it renders as an empty line
  with a checkbox. It was not rejected. It was accepted and shown as nothing.

### 3. Lost update (browser, ~1.5 min)

Click **Sync**. You have 3.5 seconds. Move to **Prepare invoice** and untick it.

Watch it sit there unticked. Then the payload lands and it ticks itself back on.

The console is clean. Say that explicitly: *no error, no warning, no failed request.*
The user unchecked a box, the box is checked, and nothing anywhere recorded that their
action was discarded.

### 4. Stale view switch (browser, ~1.5 min)

Click **Imported**, then within 1.4 s click **Completed**.

The heading says *Completed*. The rows are Imported's. The read you abandoned resolved
into a screen that never asked for it.

Do it once more slowly so the audience sees the heading and the rows disagree.

> **Closing line for Phase 1:** three different failures, one shared cause — every one of
> them is legal JavaScript that produces a wrong value instead of an error.

---

# Phase 2 — Concurrency & reconciliation rule design

**≈ 4 min. Reading and talking. Still no editing.**

Open `src/utils/parseTodos.js`. It is already in the repo and already correct — nothing
imports it yet, which is why the app still misbehaves.

### Decision 1 — identity carries its source

Point at the key: `` `${source}:${id}` ``.

The alternative was canonical dedup — decide our 101 and their 101 are the same task and
merge them. Reject it, and say why: those IDs come from two independent auto-increment
columns. Two systems reaching 101 is a coincidence, not a statement that the rows are
related. Merging on a coincidence is how you lose a task permanently, and you would never
find out.

So identity becomes `dashboard:101` and `imported:101`. Two rows, two keys, two
independent pieces of state, and React has a stable key for each.

### Decision 2 — refuse what you cannot read

Point at `toCompleted`. Boolean passes through, `"true"`/`"false"` convert, missing reads
as open — and **anything else returns `null`, and the caller drops the whole record.**

`done: 'yes'` is the case to talk about. The tempting fix is `Boolean(value)`, which is
what the broken code effectively does. That is how `"false"` became `true`. The rule
here is that a value you cannot read is not a value you may guess at: the record is
rejected and **counted**, and Phase 3 renders that count on screen.

That is the difference between losing data silently and losing it on purpose.

### Decision 3 — reconcile per row, do not fence the batch

Now open the `PHASE 3 FIX` banner in `src/state/taskStore.jsx` and read the two numbered
paragraphs.

This is the hard call, so give it the time. A monotonic epoch — stamp every load, discard
any payload that is not the newest — is less code and fixes the lost update. **It also
throws away the six rows the user never touched.** You would protect one toggle by
discarding a whole batch of good data.

So: `dirtyRef` records the rows the user has touched, and `reconcile` keeps the user's
value on those while taking the source's on every other row. The user's toggle survives
*and* the rest of the list still updates.

Then show the commit boundary: `beginLoad` issues a token, `commit` refuses it unless it
is still the newest request **and** still the screen on display. Note that the check
happens at the point where the payload tries to land — the only place that actually knows
whether it is still wanted.

Finally, open `src/state/useSourceLoad.js` and point at the returned cleanup. Belt and
braces: the fence stops a stale commit, and the cleanup stops the attempt.

---

# Phase 3 — Multi-file refactoring

**≈ 7 min. This is where you edit. WebStorm AI stays off.**

Five files, in this order. Each one is the same gesture: delete `CURRENT`, uncomment the
block under `PHASE 3 FIX`.

### 1. `src/state/taskStore.jsx`

Delete from `══ CURRENT ══` to `══ END CURRENT ══`. Select the commented block below the
banner, `⌘/`.

Say what just changed shape: there is no longer a setter any caller can call. There is a
`beginLoad`/`commit` pair, and `commit` can say no.

### 2. `src/components/TodoList.jsx`

Same gesture. Then make the point about what *left* the file:

`Boolean(todo.completed)` is gone. So is the `?? false` fallback. The component no longer
decides what a missing field means, because by the time a `Todo` reaches it, `completed`
is already a real boolean — or the record never got this far. **The prop type is the
thing enforcing it.** Keys move to `todo.key`, so our 101 and their 101 stop fighting
over one row.

### 3. `src/pages/Dashboard.jsx`

This one has live imports **above** the `CURRENT` marker — replace the whole import block
with the commented one, then delete `CURRENT` and uncomment the rest.

Point at how much left: no effect, no cleanup, no `setState`, no delay plumbing. The
screen now says which view it is and how to read its source. `useSourceLoad` owns the
rest, which is how all three screens get the same guarantee instead of three separate
chances to forget it.

### 4. `src/pages/CompletedTasks.jsx` and 5. `src/pages/ImportedTasks.jsx`

Same shape, faster — you have made the point already. Worth one line each:
Completed spells completion `isCompleted` and the screen does not know or care; Imported
hands `parseTodos` the whole envelope instead of reaching into `payload.tasks` at the
call site.

### 6. Turn the compiler on

Open `tsconfig.json` and flip `"checkJs": false` to `true`.

Say why it was off: every bug you just fixed was legal JavaScript. **No compiler was
going to catch any of them while nothing was being checked.** The contract only starts
being enforced now that there is a contract to enforce.

```bash
npm run typecheck
```

Clean, `strict`, zero `any` casts.

### 7. Show it working

Back to the browser. Three things, in order:

1. Still **seven rows** — and that is the line to land. The count never changed. What
   changed is *which* seven: **"Buy fabric for the next collection" is back**, sitting
   next to "Confirm measurements with atelier", and the blank row is gone. Both 101s,
   side by side, where before there were seven rows with one task silently missing and
   one empty line standing in for it. Nothing about the count was ever going to tell you.
2. **"2 record(s) rejected."** The blank record and `done: 'yes'` are out of the list and
   accounted for on screen.
3. Click **Sync**, untick **Prepare invoice**, wait out the 3.5 s. It stays unticked —
   and the other rows still update. Both halves of Decision 3, in one gesture.

Then Imported → Completed inside 1.4 s. Completed's heading, Completed's rows, and no
flash of the previous screen's data while it loads.

---

# Phase 4 — Deterministic timer & collision verification

**≈ 4 min.**

### 1. The parser tests were already green

```bash
npm test
```

`src/utils/parseTodos.test.js` — eight tests, and they were passing in Phase 1 too,
against code nothing imported. Worth naming: the unit under test was correct the whole
time. The bugs were in the wiring.

### 2. Turn on the race tests

Open `src/__tests__/races.test.jsx`, read the banner, then `⌘A` `⌘/`. Same for
`src/__tests__/callers.test.jsx`.

Before you run it, make the case for fake timers. The sources resolve at 120 ms, 250 ms,
1.4 s and 3.5 s. "Toggle inside the Sync window" against real timers is a race with the
test runner, and it goes intermittent in CI. `vi.advanceTimersByTime` makes the
interleaving exact — the toggle lands at a known point between the request and its
response, on every run.

```bash
npm test
```

**17 passed.**

### 3. The before/after that makes the point

This is the strongest 60 seconds in the recording, so do it deliberately.

```bash
git stash push src/state src/components src/pages tsconfig.json && npm test
```

Note the paths — a bare `git stash` would revert the test files too and hand you a green
suite, which proves nothing. This stashes only the Phase 3 source edits and leaves the
tests enabled, so you are running the new tests against the old code.

**8 failed, 9 passed.**

Now scroll the failure list and read the error types out loud. Every single one is an
`AssertionError` — a wrong value. Not one thrown error, not one crash, not one missing
element. The tests had to be written to query by visible title rather than by the
aria-label precisely so this would be true: querying the label would have failed with
"unable to find an element", which is a *loud* failure and the wrong story.

```bash
git stash pop && npm test
```

Back to 17 passed.

### 4. The invariant you did not break

Finish on `callers.test.jsx`. These assert the full rendered list for all three screens —
every valid title, in the same relative order, with the same completion state.

This is the test that would catch an over-eager fix: a dedup that merged the two
"Confirm client measurements" rows, a sort that tidied the order, a parser that quietly
defaulted `done: 'yes'` to `false`. The fix was allowed to change the three broken
behaviours and nothing else, and this is what holds it to that.

> **Closing line:** three silent failures, three decisions, and the thing that makes it
> finished is that the failures are now deterministic tests instead of something you have
> to already know to look for.

---

## Timing

| Phase | Target | Content |
| --- | --- | --- |
| 1 | 6 min | audit the three sources, reproduce all three bugs in the browser |
| 2 | 4 min | the three decisions and the alternatives rejected |
| 3 | 7 min | five files, then `checkJs: true`, then the browser |
| 4 | 4 min | fake timers, 17 passed, `git stash` before/after |

**Total ≈ 21 min.**

## If you need to reset mid-take

```bash
git checkout -- . && npm test
```

Back to broken-and-green. Nothing to un-stash, no branch to switch.
