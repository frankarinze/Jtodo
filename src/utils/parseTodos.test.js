import { describe, expect, it } from 'vitest';
import { parseTodos } from './parseTodos.js';
import {
  ambiguous,
  legacy,
  noCompleted,
  noTitle,
  notAList,
  standard,
} from '../data/fixtures.js';

describe('parseTodos', () => {
  it('passes a standard array through', () => {
    expect(parseTodos(standard)).toEqual({
      todos: [{ id: '1', title: 'Buy fabric', completed: false }],
      rejected: 0,
    });
  });

  it('unwraps { tasks: [...] } and renames _id/text/done', () => {
    expect(parseTodos(legacy)).toEqual({
      todos: [{ id: '4', title: 'Prepare invoice', completed: true }],
      rejected: 0,
    });
  });

  it('defaults a missing completion status to false', () => {
    expect(parseTodos(noCompleted).todos[0]?.completed).toBe(false);
  });

  it('rejects a record with no title', () => {
    expect(parseTodos(noTitle)).toEqual({ todos: [], rejected: 1 });
  });

  it('rejects an ambiguous value instead of guessing', () => {
    expect(parseTodos(ambiguous)).toEqual({ todos: [], rejected: 1 });
  });

  it('returns an empty list for an unrecognised top-level shape', () => {
    expect(parseTodos(notAList)).toEqual({ todos: [], rejected: 0 });
  });
});
