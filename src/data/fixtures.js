// Named messy inputs, used by the tests only. Each one is a shape a real
// source has actually sent us at some point.

export const standard = [{ id: 101, title: 'Buy fabric', completed: false }];

export const legacy = {
  tasks: [{ _id: '104', text: 'Prepare invoice', done: 'true' }],
};

export const noCompleted = [{ id: 105, title: 'Chase the courier' }];
export const noTitle = [{ id: 106, completed: true }];
export const ambiguous = [{ id: 108, title: 'Reorder thread', completed: 'yes' }];
export const notAList = { rows: [] };

// The same raw id, used by two different systems for two different tasks.
// This pair is the whole reason identity has to carry its source.
export const collidingOurs = [{ id: 101, title: 'Buy fabric', completed: false }];

export const collidingTheirs = {
  tasks: [{ _id: '101', text: 'Confirm measurements with atelier', done: 'true' }],
};
