import { createContext, useContext, useState } from 'react';

// One store behind all three screens: whichever screen is mounted loads its
// source and writes the result in here.
const TaskStoreContext = createContext(null);

// Flattens whatever a source sends into something TodoList can render.
// Keys differ per source, so read all the spellings; de-duplicate by id so a
// row never appears twice.
const normalize = (records) => {
  const byId = new Map();

  records.forEach((record) => {
    const id = String(record.id ?? record._id);
    byId.set(id, {
      id,
      title: record.title ?? record.text,
      completed: record.completed ?? record.done ?? record.isCompleted ?? false,
    });
  });

  return [...byId.values()];
};

export const TaskStoreProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);

  // Called by a screen once its payload arrives.
  const ingest = (records) => setTasks(normalize(records));

  const toggle = (id) =>
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );

  return (
    <TaskStoreContext.Provider value={{ tasks, ingest, toggle }}>
      {children}
    </TaskStoreContext.Provider>
  );
};

export const useTaskStore = () => {
  const store = useContext(TaskStoreContext);
  if (!store) throw new Error('useTaskStore must be used inside TaskStoreProvider');
  return store;
};
