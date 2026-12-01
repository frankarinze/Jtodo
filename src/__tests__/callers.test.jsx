import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import Dashboard from '../pages/Dashboard.jsx';
import CompletedTasks from '../pages/CompletedTasks.jsx';
import ImportedTasks from '../pages/ImportedTasks.jsx';
import ImportedTasksB from '../pages/ImportedTasksB.jsx';

/** @param {HTMLElement} el */
const rows = (el) =>
  [...el.querySelectorAll('.todo-list li')].map((li) => [
    li.querySelector('span')?.textContent,
    li.getAttribute('data-completed'),
  ]);

describe('every existing caller still renders correctly', () => {
  it('Dashboard: unchanged titles, order and completion', () => {
    const { container } = render(<Dashboard />);
    expect(rows(container)).toEqual([
      ['Buy fabric for the next collection', 'false'],
      ['Contact the production team', 'false'],
      ['Confirm client measurements', 'true'],
    ]);
  });

  it('Completed: isCompleted now shows as done (was silently wrong before)', () => {
    const { container } = render(<CompletedTasks />);
    expect(rows(container)).toEqual([
      ['Confirm client measurements', 'true'],
      ['Pay the pattern cutter', 'true'],
      ['Archive last season samples', 'false'],
    ]);
  });

  it('Imported: renders instead of crashing, and reports what it dropped', () => {
    const { container } = render(<ImportedTasks />);
    expect(rows(container)).toEqual([
      ['Confirm measurements', 'false'],
      ['Prepare invoice', 'true'],
      ['Chase the courier', 'false'],
    ]);
    expect(screen.getByText('2 record(s) rejected.')).toBeTruthy();
  });

  it('both approaches produce the same output', () => {
    const a = render(<ImportedTasks />);
    const b = render(<ImportedTasksB />);
    expect(rows(a.container)).toEqual(rows(b.container));
  });
});
