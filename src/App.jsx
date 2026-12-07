import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import CompletedTasks from './pages/CompletedTasks.jsx';
import ImportedTasks from './pages/ImportedTasks.jsx';
import { TaskStoreProvider } from './state/taskStore.jsx';

const SCREENS = [
  { key: 'dashboard', label: 'Dashboard', Screen: Dashboard },
  { key: 'completed', label: 'Completed', Screen: CompletedTasks },
  { key: 'imported', label: 'Imported', Screen: ImportedTasks },
  { key: 'importedB', label: 'Imported (B)', Screen: ImportedTasksB },
];

const App = () => {
  const [active, setActive] = useState('dashboard');
  const current = SCREENS.find((screen) => screen.key === active);

  return (
    <TaskStoreProvider>
      <main className="app">
        <h1 className="app__title">My Tasks</h1>
        <p className="app__sub">Three screens, one shared list component, one store.</p>

        <nav className="tabs">
          {SCREENS.map((screen) => (
            <button
              key={screen.key}
              type="button"
              onClick={() => setActive(screen.key)}
              aria-current={screen.key === active ? 'page' : undefined}
            >
              {screen.label}
            </button>
          ))}
        </nav>

        {current && <current.Screen />}
      </main>
    </TaskStoreProvider>
  );
};

export default App;
