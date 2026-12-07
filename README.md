# My Tasks

A small task list. Three screens — Dashboard, Completed, Imported — all render
through one shared `TodoList`, and all write into one shared task store.

Each screen loads its source asynchronously with a simulated delay, and rows can
be ticked off in place.

```
npm install
npm run dev
npm test
```

Data sources differ in shape (`completed` / `isCompleted` / `done`) and their IDs
come from separate auto-increment columns, so some IDs overlap between sources.
