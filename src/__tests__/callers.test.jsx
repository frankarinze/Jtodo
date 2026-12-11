/* ══ PHASE 4 — the data-preservation invariant ═════════════════════════════

   The races tests prove the bugs are gone. These prove the fix did not buy
   that by changing anything it was not supposed to: every valid title still
   renders, in the same relative order, with the same completion state, on
   all three screens.

   This is the test that would catch an over-eager fix — a dedup that merged
   the two "Confirm client measurements" rows, or a sort that tidied the
   order, or a parser that quietly defaulted `done: 'yes'` to false.

   To enable: ⌘A, then ⌘/. Expect these to fail on the broken code too — not
   because the titles are wrong, but because the rows are missing.
   ═════════════════════════════════════════════════════════════════════════ */

// import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
// import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
// import App from '../App.jsx';
//
// /** @param {number} ms */
// const advance = async (ms) => {
//   await act(async () => {
//     vi.advanceTimersByTime(ms);
//   });
// };
//
// // Title and completion for every row on screen, in render order.
// const rendered = () =>
//   screen.getAllByRole('listitem').map((item) => ({
//     title: item.querySelector('span')?.textContent,
//     completed: item.getAttribute('data-completed') === 'true',
//   }));
//
// beforeEach(() => vi.useFakeTimers());
// afterEach(() => {
//   cleanup();
//   vi.useRealTimers();
// });
//
// describe('what each screen renders', () => {
//   it('Dashboard shows our tasks, then the imported ones', async () => {
//     render(<App />);
//     await advance(1500);
//
//     expect(rendered()).toEqual([
//       { title: 'Buy fabric for the next collection', completed: false },
//       { title: 'Contact the production team', completed: false },
//       { title: 'Confirm client measurements', completed: true },
//       // Their 101 and their 103. Same numbers as ours, different tasks.
//       { title: 'Confirm measurements with atelier', completed: true },
//       { title: 'Confirm client measurements', completed: false },
//       { title: 'Prepare invoice', completed: true },
//       { title: 'Chase the courier', completed: false },
//     ]);
//
//     // 106 has no title, 108 says done: 'yes'. Neither is guessed at.
//     expect(screen.getByText('2 record(s) rejected.')).toBeTruthy();
//   });
//
//   it('Completed reads isCompleted', async () => {
//     render(<App />);
//     await advance(1500);
//     fireEvent.click(screen.getByRole('button', { name: 'Completed' }));
//     await advance(300);
//
//     expect(rendered()).toEqual([
//       { title: 'Confirm client measurements', completed: true },
//       { title: 'Pay the pattern cutter', completed: true },
//       { title: 'Archive last season samples', completed: false },
//     ]);
//   });
//
//   it('Imported unwraps the envelope and reports the two it dropped', async () => {
//     render(<App />);
//     await advance(1500);
//     fireEvent.click(screen.getByRole('button', { name: 'Imported' }));
//     await advance(1500);
//
//     expect(rendered()).toEqual([
//       { title: 'Confirm measurements with atelier', completed: true },
//       { title: 'Confirm client measurements', completed: false },
//       { title: 'Prepare invoice', completed: true },
//       { title: 'Chase the courier', completed: false },
//     ]);
//
//     expect(screen.getByText('2 record(s) rejected.')).toBeTruthy();
//   });
// });
