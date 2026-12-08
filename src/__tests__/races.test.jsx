import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App.jsx';

// Source delays: dashboard 120ms, completed 250ms, imported 1400ms,
// and an explicit Sync is 3500ms. Every window below is deliberate.
const SETTLED = 1500;

/** @param {number} ms */
const advance = async (ms) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

/** @param {string} label @returns {HTMLInputElement} */
const row = (label) => /** @type {HTMLInputElement} */ (screen.getByLabelText(label));

/** @param {string} name */
const tab = (name) => screen.getByRole('button', { name });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('a toggle made while a read is in flight', () => {
  it('survives the payload that lands after it', async () => {
    render(<App />);
    await advance(SETTLED);

    fireEvent.click(tab('Sync'));
    fireEvent.click(row('Prepare invoice (imported)'));
    expect(row('Prepare invoice (imported)').checked).toBe(false);

    // The 3500ms payload still says this task is done.
    await advance(4000);

    expect(row('Prepare invoice (imported)').checked).toBe(false);
  });

  it('still takes the payload for the rows the user did not touch', async () => {
    render(<App />);
    await advance(SETTLED);

    fireEvent.click(tab('Sync'));
    fireEvent.click(row('Prepare invoice (imported)'));
    await advance(4000);

    expect(row('Confirm client measurements (dashboard)').checked).toBe(true);
    expect(row('Contact the production team (dashboard)').checked).toBe(false);
    expect(screen.getAllByRole('checkbox')).toHaveLength(7);
  });
});

describe('a read left in flight by a screen switch', () => {
  it('does not land on the screen the user switched to', async () => {
    render(<App />);
    await advance(SETTLED);

    fireEvent.click(tab('Imported'));
    await advance(200); // the 1400ms imported read is still open
    fireEvent.click(tab('Completed'));
    await advance(2000); // both reads resolve

    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Completed');
    expect(screen.queryByLabelText('Prepare invoice (imported)')).toBeNull();
    expect(row('Pay the pattern cutter (completed)').checked).toBe(true);
    expect(screen.getAllByRole('checkbox')).toHaveLength(3);
  });

  it('does not leave the previous screen rows on screen while the new read runs', async () => {
    render(<App />);
    await advance(SETTLED);

    fireEvent.click(tab('Completed'));
    await advance(10); // the completed read has not resolved yet

    expect(screen.queryByLabelText('Prepare invoice (imported)')).toBeNull();
    expect(screen.queryAllByRole('checkbox')).toHaveLength(0);
  });
});

describe('two sources that number a task the same', () => {
  it('renders both, with their own state', async () => {
    render(<App />);
    await advance(SETTLED);

    // Both of these are id 101, from different sources.
    expect(row('Buy fabric for the next collection (dashboard)').checked).toBe(false);
    expect(row('Confirm measurements with atelier (imported)').checked).toBe(true);

    fireEvent.click(row('Buy fabric for the next collection (dashboard)'));

    expect(row('Buy fabric for the next collection (dashboard)').checked).toBe(true);
    expect(row('Confirm measurements with atelier (imported)').checked).toBe(true);

    fireEvent.click(row('Confirm measurements with atelier (imported)'));

    expect(row('Confirm measurements with atelier (imported)').checked).toBe(false);
    expect(row('Buy fabric for the next collection (dashboard)').checked).toBe(true);
  });

  it('keeps both records rather than dropping one', async () => {
    render(<App />);
    await advance(SETTLED);

    const keys = screen
      .getAllByRole('checkbox')
      .map((checkbox) => checkbox.getAttribute('aria-label'));

    expect(keys).toContain('Buy fabric for the next collection (dashboard)');
    expect(keys).toContain('Confirm measurements with atelier (imported)');
    expect(new Set(keys).size).toBe(keys.length);
  });
});
