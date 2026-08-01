import { useMemo, useState } from 'react';
import TaskFilters from './components/TaskFilters.jsx';
import TaskForm from './components/TaskForm.jsx';
import TaskList from './components/TaskList.jsx';
import { STATUS_FILTERS, createTask, filterTasks } from './lib/tasks.js';

/**
 * Sample data so the first load shows a populated interface.
 *
 * Everything here is in memory, so a page reload discards every change.
 * Milestone 5 replaces this constant with a fetch against the Express API.
 */
const SEED_TASKS = [
  {
    id: 'seed-1',
    title: 'Read the CLAUDE.md working agreement',
    completed: true,
    createdAt: '2026-08-01T09:00:00.000Z',
  },
  {
    id: 'seed-2',
    title: 'Review the Milestone 3 pull request',
    completed: false,
    createdAt: '2026-08-01T09:05:00.000Z',
  },
  {
    id: 'seed-3',
    title: 'Decide where task state should live once the API exists',
    completed: false,
    createdAt: '2026-08-01T09:10:00.000Z',
  },
];

/**
 * Application root and the single owner of task state.
 *
 * State lives here rather than in the components that display it because two
 * siblings need it: the list renders tasks and the filter bar narrows them.
 * The nearest common parent is the only place both can read from, and pushing
 * it any lower would mean synchronising two copies.
 */
export default function App() {
  const [tasks, setTasks] = useState(SEED_TASKS);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(STATUS_FILTERS.ALL);

  // Derived, never stored: a `visibleTasks` piece of state would be a second
  // copy of the list that can disagree with the first one. useMemo only skips
  // recomputation, it does not change the meaning of the expression.
  const visibleTasks = useMemo(() => filterTasks(tasks, { query, status }), [tasks, query, status]);

  const remaining = tasks.filter((task) => !task.completed).length;

  // Every handler passes an updater function to setTasks instead of reading
  // `tasks` directly. React batches updates, so the closed-over `tasks` can be
  // one render behind; the updater always receives the current value.
  function handleAdd(title) {
    setTasks((current) => [createTask(title), ...current]);
  }

  function handleToggle(id) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task)),
    );
  }

  function handleRename(id, title) {
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, title } : task)));
  }

  function handleDelete(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Task Manager</h1>
        <p className="app__count">
          {remaining === 0
            ? 'Nothing left to do.'
            : `${remaining} task${remaining === 1 ? '' : 's'} remaining`}
        </p>
      </header>

      <main className="app__main">
        <TaskForm onAdd={handleAdd} />
        <TaskFilters
          query={query}
          status={status}
          onQueryChange={setQuery}
          onStatusChange={setStatus}
        />
        <TaskList
          tasks={visibleTasks}
          totalCount={tasks.length}
          onToggle={handleToggle}
          onRename={handleRename}
          onDelete={handleDelete}
        />
      </main>

      <footer className="app__footer">
        Tasks are held in memory only — a reload restores the sample list.
      </footer>
    </div>
  );
}
