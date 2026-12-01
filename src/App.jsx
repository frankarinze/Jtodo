import { useState } from 'react';
import Dashboard from './pages/Dashboard.jsx';
import CompletedTasks from './pages/CompletedTasks.jsx';
import ImportedTasks from './pages/ImportedTasks.jsx';
import ImportedTasksB from './pages/ImportedTasksB.jsx';

const SCREENS = {
  dashboard: { label: 'Dashboard', Screen: Dashboard },
  completed: { label: 'Completed', Screen: CompletedTasks },
  imported: { label: 'Imported', Screen: ImportedTasks },
  importedB: { label: 'Imported (B)', Screen: ImportedTasksB },
};

/** @typedef {keyof typeof SCREENS} ScreenKey */

export default function App() {
  const [screen, setScreen] = useState(/** @type {ScreenKey} */ ('dashboard'));
  const { Screen } = SCREENS[screen];

  return (
    <main className="app">
      <h1 className="app__title">My Tasks</h1>
      <p className="app__sub">A read-only task list. Four screens, one shared list component.</p>

      <nav className="tabs">
        {Object.entries(SCREENS).map(([key, { label }]) => (
          <button
            key={key}
            type="button"
            onClick={() => setScreen(/** @type {ScreenKey} */ (key))}
            aria-current={screen === key ? 'page' : undefined}
          >
            {label}
          </button>
        ))}
      </nav>

      <Screen />
    </main>
  );
}
