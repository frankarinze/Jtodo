/* ══ PHASE 4 — the three silent failures, as tests ═════════════════════════

   Commented out so `npm test` is green on the broken code. That is
   deliberate: the bugs are invisible to the suite as it stands, which is why
   they shipped.

   To enable: ⌘A, then ⌘/. Run it against the BROKEN code first — all six
   fail, and every one fails as a wrong value rather than a thrown error.
   That is the whole claim, demonstrated.

   Which is also why the helpers below find rows by their visible title
   instead of by the aria-label. The label changes in Phase 3, and querying
   on it would make the "before" run fail with "unable to find an element" —
   a loud failure, and the wrong story. Title and `data-completed` read the
   same in both states, so what you see fail is the value.

   Why fake timers: the sources resolve at 120ms, 250ms, 1.4s and 3.5s. With
   real timers, "toggle inside the Sync window" is a race against the test
   runner and goes intermittent in CI. `vi.advanceTimersByTime` makes the
   interleaving exact — the toggle lands at a known point between the request
   and its response, every run.
   ═════════════════════════════════════════════════════════════════════════ */

// import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
// import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// import App from '../App.jsx';
//
// // Long enough for every source to have resolved.
// const SETTLED = 1500;
//
// /** @param {number} ms */
// const advance = async (ms) => {
//   await act(async () => {
//     vi.advanceTimersByTime(ms);
//   });
// };
//
// /** @param {string} name */
// const tab = (name) => screen.getByRole('button', { name });
//
// // Every row on screen, in render order.
// const rows = () =>
//   screen.getAllByRole('listitem').map((item) => ({
//     title: item.querySelector('span')?.textContent,
//     completed: item.getAttribute('data-completed') === 'true',
//   }));
//
// const titles = () => rows().map((row) => row.title);
//
// /** @param {string} title @param {number} [nth] */
// const completedOf = (title, nth = 0) =>
//   rows().filter((row) => row.title === title)[nth]?.completed;
//
// // Click the checkbox of the nth row carrying this title. Returns false when
// // there is no such row, so a missing row shows up as a failed expectation
// // instead of a TypeError.
// /** @param {string} title @param {number} [nth] */
// const toggleRow = (title, nth = 0) => {
//   const match = screen
//     .getAllByRole('listitem')
//     .filter((item) => item.querySelector('span')?.textContent === title)[nth];
//
//   const checkbox = match?.querySelector('input[type="checkbox"]');
//   if (!checkbox) return false;
//
//   fireEvent.click(checkbox);
//   return true;
// };
//
// beforeEach(() => vi.useFakeTimers());
// afterEach(() => {
//   cleanup();
//   vi.useRealTimers();
// });
//
// describe('a toggle made while a read is in flight', () => {
//   it('survives the payload that lands after it', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     fireEvent.click(tab('Sync')); // 3.5s read starts
//     expect(toggleRow('Prepare invoice')).toBe(true);
//     expect(completedOf('Prepare invoice')).toBe(false);
//
//     await advance(4000); // the payload arrives, saying done: 'true'
//
//     // Broken: the payload overwrites the user and the tick flips back.
//     // Fixed: the row is dirty, so reconcile holds the user's value.
//     expect(completedOf('Prepare invoice')).toBe(false);
//   });
//
//   it('still takes the payload for the rows the user did not touch', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     fireEvent.click(tab('Sync'));
//     expect(toggleRow('Prepare invoice')).toBe(true);
//     await advance(4000);
//
//     // This is the test that rules out the simpler fix. Fencing the whole
//     // batch on a dirty row would pass the test above and fail this one.
//     expect(titles()).toEqual([
//       'Buy fabric for the next collection',
//       'Contact the production team',
//       'Confirm client measurements',
//       'Confirm measurements with atelier',
//       'Confirm client measurements',
//       'Prepare invoice',
//       'Chase the courier',
//     ]);
//
//     // Our 103 is done; theirs is not. Both still say what their source says.
//     expect(completedOf('Confirm client measurements', 0)).toBe(true);
//     expect(completedOf('Confirm client measurements', 1)).toBe(false);
//   });
// });
//
// describe('a read left in flight by a screen switch', () => {
//   it('does not land on the screen the user switched to', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     fireEvent.click(tab('Imported')); // 1.4s read starts
//     await advance(200);
//     fireEvent.click(tab('Completed')); // user leaves before it resolves
//     await advance(2000); // Imported's payload arrives in here
//
//     expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Completed');
//
//     // Broken: Imported's rows are sitting under the Completed heading.
//     expect(titles()).toEqual([
//       'Confirm client measurements',
//       'Pay the pattern cutter',
//       'Archive last season samples',
//     ]);
//   });
//
//   it('does not leave the previous rows showing while the new read runs', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     fireEvent.click(tab('Completed'));
//     await advance(10); // heading has changed, data has not arrived yet
//
//     expect(screen.queryAllByRole('listitem')).toHaveLength(0);
//   });
// });
//
// describe('two sources that number a task the same', () => {
//   it('keeps both records rather than dropping one', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     // Our 101 and their 101 are two different tasks.
//     expect(titles()).toContain('Buy fabric for the next collection');
//     expect(titles()).toContain('Confirm measurements with atelier');
//   });
//
//   it('gives each of them its own state', async () => {
//     render(<App />);
//     await advance(SETTLED);
//
//     expect(completedOf('Buy fabric for the next collection')).toBe(false);
//     expect(completedOf('Confirm measurements with atelier')).toBe(true);
//
//     // Broken: our 101 was overwritten on ingest, so there is no row to click.
//     expect(toggleRow('Buy fabric for the next collection')).toBe(true);
//
//     expect(completedOf('Buy fabric for the next collection')).toBe(true);
//     // Toggling ours must not move theirs.
//     expect(completedOf('Confirm measurements with atelier')).toBe(true);
//   });
// });
