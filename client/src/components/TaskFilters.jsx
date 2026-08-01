import { STATUS_FILTERS } from '../lib/tasks.js';

/**
 * Declared once at module scope, not rebuilt on every render — the list is
 * constant, and a fresh array each render would defeat any memoisation
 * downstream of it.
 */
const STATUS_OPTIONS = [
  { value: STATUS_FILTERS.ALL, label: 'All' },
  { value: STATUS_FILTERS.ACTIVE, label: 'Active' },
  { value: STATUS_FILTERS.COMPLETED, label: 'Completed' },
];

/**
 * Search box and status chips.
 *
 * This component holds no state of its own: it renders the values it is given
 * and reports intent upward. Keeping it that way means the filter can be
 * reset, restored from a URL, or driven by tests without touching this file.
 *
 * @param {{
 *   query: string,
 *   status: string,
 *   onQueryChange: (query: string) => void,
 *   onStatusChange: (status: string) => void,
 * }} props
 */
export default function TaskFilters({ query, status, onQueryChange, onStatusChange }) {
  return (
    <section className="filters" aria-label="Filter tasks">
      <label className="filters__field" htmlFor="task-search">
        <span className="filters__label">Search</span>
        <input
          id="task-search"
          className="filters__input"
          type="search"
          value={query}
          placeholder="Filter by title"
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>

      <div className="filters__chips" role="group" aria-label="Completion status">
        {STATUS_OPTIONS.map((option) => {
          const isActive = option.value === status;

          return (
            <button
              key={option.value}
              className={isActive ? 'chip chip--active' : 'chip'}
              type="button"
              // aria-pressed communicates the toggle state to assistive tech;
              // the highlight colour alone is invisible to a screen reader.
              aria-pressed={isActive}
              onClick={() => onStatusChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
