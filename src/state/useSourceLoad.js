import { useCallback, useEffect, useState } from 'react';
import { useTaskStore } from './taskStore.jsx';

/**
 * @typedef {import('../utils/parseTodos.js').ParsedTodos} ParsedTodos
 * @typedef {{ delay?: number }} ReadOptions
 */

// The one hook every screen loads through. It takes a token from the store
// before the read starts and only commits with that token afterwards, so the
// store is able to refuse a payload that is no longer relevant.
//
// `view` is the short name the store fences on.
// `read` is how this screen turns its own source into a ParsedTodos.
/**
 * @param {string} view
 * @param {(options?: ReadOptions) => Promise<ParsedTodos>} read
 */
export const useSourceLoad = (view, read) => {
  const { beginLoad, commit } = useTaskStore();
  const [pending, setPending] = useState(true);

  const run = useCallback(
    /** @param {ReadOptions} [options] */
    (options) => {
      let cancelled = false;
      const token = beginLoad(view);
      setPending(true);

      read(options).then((parsed) => {
        if (cancelled) return;
        commit(token, parsed);
        setPending(false);
      });

      // React runs this on unmount. Flipping `cancelled` stops an in-flight
      // read from committing after the screen is gone — the second line of
      // defence, behind the store's own fence.
      return () => {
        cancelled = true;
      };
    },
    [view, read, beginLoad, commit],
  );

  useEffect(() => run(), [run]);

  return { pending, reload: run };
};
