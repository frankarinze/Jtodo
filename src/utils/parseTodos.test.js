import { describe, expect, it } from 'vitest';
import { mergeSources, parseTodos } from './parseTodos.js';
import {
  ambiguous,
  collidingOurs,
  collidingTheirs,
  legacy,
  noCompleted,
  noTitle,
  notAList,
  standard,
} from '../data/fixtures.js';

describe('parseTodos', () => {
  it('accepts the in-app array shape', () => {
    expect(parseTodos(standard, 'dashboard')).toEqual({
      todos: [
        {
          key: 'dashboard:101',
          source: 'dashboard',
          sourceId: '101',
          title: 'Buy fabric',
          completed: false,
        },
      ],
      rejected: 0,
    });
  });

  it('accepts the legacy envelope and converts a string completion', () => {
    const { todos, rejected } = parseTodos(legacy, 'imported');
    expect(rejected).toBe(0);
    expect(todos[0]).toMatchObject({ key: 'imported:104', title: 'Prepare invoice', completed: true });
  });

  it('treats a missing completion as open', () => {
    expect(parseTodos(noCompleted, 'imported').todos[0]).toMatchObject({ completed: false });
  });

  it('drops a record with no usable title', () => {
    expect(parseTodos(noTitle, 'imported')).toEqual({ todos: [], rejected: 1 });
  });

  it('drops a record whose completion cannot be read, rather than guessing', () => {
    expect(parseTodos(ambiguous, 'imported')).toEqual({ todos: [], rejected: 1 });
  });

  it('returns an empty list for a top level it does not recognise', () => {
    expect(parseTodos(notAList, 'imported')).toEqual({ todos: [], rejected: 0 });
  });
});

describe('identity across sources', () => {
  it('keeps two sources that both number a task 101 as two records', () => {
    const { todos } = mergeSources([
      { source: 'dashboard', input: collidingOurs },
      { source: 'imported', input: collidingTheirs },
    ]);

    expect(todos).toHaveLength(2);
    expect(todos.map((todo) => todo.key)).toEqual(['dashboard:101', 'imported:101']);
    expect(new Set(todos.map((todo) => todo.key)).size).toBe(2);
    expect(todos.map((todo) => todo.sourceId)).toEqual(['101', '101']);
  });

  it('sums what every source dropped', () => {
    expect(
      mergeSources([
        { source: 'dashboard', input: noTitle },
        { source: 'imported', input: ambiguous },
      ]).rejected
    ).toBe(2);
  });
});
