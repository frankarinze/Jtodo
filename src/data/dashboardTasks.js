// The in-app shape, written when the app was first built.
// IDs come from this app's own auto-increment column.
export const dashboardTasks = [
  { id: 101, title: 'Buy fabric for the next collection', completed: false },
  { id: 102, title: 'Contact the production team', completed: false },
  { id: 103, title: 'Confirm client measurements', completed: true },
];

/** Simulates the dashboard read. Fast on mount, slow on an explicit sync. */
export const loadDashboardTasks = ({ delay = 120 } = {}) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(dashboardTasks), delay);
  });
