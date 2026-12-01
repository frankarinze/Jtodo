// Messy inputs, used by the tests only.
export const standard = [{ id: 1, title: 'Buy fabric', completed: false }];
export const legacy = { tasks: [{ _id: '4', text: 'Prepare invoice', done: 'true' }] };
export const noCompleted = [{ id: 5, title: 'Chase the courier' }];
export const noTitle = [{ id: 6, completed: true }];
export const ambiguous = [{ id: 8, title: 'Reorder thread', completed: 'yes' }];
export const notAList = { rows: [] };
