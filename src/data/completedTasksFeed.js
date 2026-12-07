// Shape used by the "Completed" screen, added later by a different feature.
// Note the key: `isCompleted`, not `completed`.
export const completedTasksFeed = [
  { id: 103, title: 'Confirm client measurements', isCompleted: true },
  { id: 107, title: 'Pay the pattern cutter', isCompleted: true },
  { id: 109, title: 'Archive last season samples', isCompleted: false },
];

/** Simulates the completed-feed read. */
export const loadCompletedTasks = ({ delay = 250 } = {}) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(completedTasksFeed), delay);
  });
