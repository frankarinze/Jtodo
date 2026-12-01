import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import CompletedTasks from './pages/CompletedTasks.jsx';
import ImportedTasks from './pages/ImportedTasks.jsx';

const SCREENS = {
  dashboard: { label: 'Dashboard', render: () => <Dashboard /> },
  completed: { label: 'Completed', render: () => <CompletedTasks /> },
  imported: { label: 'Imported', render: () => <ImportedTasks /> },
};

export default function App() {
  const [screen, setScreen] = useState('dashboard');

  return (
    <main className="app">
      <h1 className="app__title">My Tasks</h1>
      <p className="app__sub">A read-only task list. Three screens, one shared list component.</p>

      <nav className="tabs">
        {Object.entries(SCREENS).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            onClick={() => setScreen(key)}
            aria-current={screen === key ? 'page' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>

      {SCREENS[screen].render()}
    </main>
  );
}
