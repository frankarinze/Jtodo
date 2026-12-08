import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

/** @param {number} ms */
const advance = async (ms) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

/** Titles, in render order, with the completion each row shows. */
const rendered = () =>
  screen.getAllByRole('listitem').map((item) => ({
    title: item.querySelector('span')?.textContent,
    completed: item.getAttribute('data-completed') === 'true',
  }));

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('what each screen renders', () => {
  it('Dashboard shows our tasks then the imported ones, and counts what it dropped', async () => {
    render(<App />);
    await advance(1500);

    expect(rendered()).toEqual([
      { title: 'Buy fabric for the next collection', completed: false },
      { title: 'Contact the production team', completed: false },
      { title: 'Confirm client measurements', completed: true },
      { title: 'Confirm measurements with atelier', completed: true },
      { title: 'Confirm client measurements', completed: false },
      { title: 'Prepare invoice', completed: true },
      { title: 'Chase the courier', completed: false },
    ]);
    expect(screen.getByText('2 record(s) rejected.')).toBeTruthy();
  });

  it('Completed reads isCompleted, so finished rows say Done', async () => {
    render(<App />);
    await advance(1500);
    fireEvent.click(screen.getByRole('button', { name: 'Completed' }));
    await advance(300);

    expect(rendered()).toEqual([
      { title: 'Confirm client measurements', completed: true },
      { title: 'Pay the pattern cutter', completed: true },
      { title: 'Archive last season samples', completed: false },
    ]);
    expect(screen.queryByText(/rejected/)).toBeNull();
  });

  it('Imported renders the envelope and reports the two it could not read', async () => {
    render(<App />);
    await advance(1500);
    fireEvent.click(screen.getByRole('button', { name: 'Imported' }));
    await advance(1500);

    expect(rendered()).toEqual([
      { title: 'Confirm measurements with atelier', completed: true },
      { title: 'Confirm client measurements', completed: false },
      { title: 'Prepare invoice', completed: true },
      { title: 'Chase the courier', completed: false },
    ]);
    expect(screen.getByText('2 record(s) rejected.')).toBeTruthy();
  });
});
