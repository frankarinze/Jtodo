// Payload from the old system we migrated from. Still arrives exactly like this:
// an envelope, `_id`/`text`, and completion as a *string*.
// Its IDs come from that system's own auto-increment column, so they overlap
// with ours by coincidence, not because they are the same task.
export const importedTasks = {
  tasks: [
    { _id: '101', text: 'Confirm measurements with atelier', done: 'true' },
    { _id: '103', text: 'Confirm client measurements', done: 'false' },
    { _id: '104', text: 'Prepare invoice', done: 'true' },
    { _id: '105', text: 'Chase the courier' },
    { _id: '106', done: 'true' },
    { _id: '108', text: 'Reorder thread', done: 'yes' },
  ],
};

/** Simulates the import read. This is the slow one. */
export const loadImportedTasks = ({ delay = 1400 } = {}) =>
  new Promise((resolve) => {
    setTimeout(() => resolve(importedTasks), delay);
  });
