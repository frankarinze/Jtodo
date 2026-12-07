import { useCallback, useEffect, useState } from 'react';
import { useTaskStore } from './taskStore.jsx';

/**
 * @typedef {import('../utils/parseTodos.js').ParsedTodos} ParsedTodos
 * @typedef {{ delay?: number }} ReadOptions
 */

/**
 * Runs a screen's source read and hands the result to the store's fence.
 * Cleanup cancels the in-flight read on unmount, so switching screens can
 * never deliver the old screen's payload to the new one.
 *
 * @param {string} view
 * @param {(options?: ReadOptions) => Promise<ParsedTodos>} read
 */
export const useSourceLoad = (view, read) => {
  const { beginLoad, commit } = useTaskStore();
  const [pending, setPending] = useState(true);

  /** @type {(options?: ReadOptions) => () => void} */
  const run = useCallback(
    (options) => {
      let cancelled = false;
      const token = beginLoad(view);
      setPending(true);

      read(options).then((parsed) => {
        if (cancelled) return;
        commit(token, parsed);
        setPending(false);
      });

      return () => {
        cancelled = true;
      };
    },
    [view, read, beginLoad, commit]
  );

  useEffect(() => run(), [run]);

  return { pending, reload: run };
};
