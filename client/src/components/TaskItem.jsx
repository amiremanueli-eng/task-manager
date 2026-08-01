import { useEffect, useRef, useState } from 'react';

/**
 * A single row: toggle, inline rename, delete.
 *
 * Edit mode is local state rather than something the parent tracks, because no
 * other component needs to know that this row is being edited. State belongs
 * at the lowest level that can hold it.
 *
 * @param {{
 *   task: import('../lib/tasks.js').Task,
 *   onToggle: (id: string) => void,
 *   onRename: (id: string, title: string) => void,
 *   onDelete: (id: string) => void,
 * }} props
 */
export default function TaskItem({ task, onToggle, onRename, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  // Move focus into the field when editing opens. A ref is the escape hatch
  // for the cases React has no declarative answer for, and focus is the
  // canonical one. The `autoFocus` attribute would do this too, but it also
  // steals focus on initial page load, which disorients screen reader users.
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function startEditing() {
    // Seed the draft from the task each time, so a previous cancelled edit
    // cannot leak into this one.
    setDraft(task.title);
    setError('');
    setIsEditing(true);
  }

  function stopEditing() {
    setIsEditing(false);
    setError('');
  }

  function handleSubmit(event) {
    event.preventDefault();

    const trimmed = draft.trim();

    // An empty title would leave a row nobody can identify. Say so and keep
    // the field open to be corrected — silently reverting to the old title
    // looks like the Save button is broken (CLAUDE.md §4). This is the same
    // rule, and the same wording, that TaskForm applies to new tasks.
    if (trimmed === '') {
      setError('A task needs a title.');
      return;
    }

    // An unchanged title is not an error, it just is not worth a state update.
    if (trimmed !== task.title) {
      onRename(task.id, trimmed);
    }
    stopEditing();
  }

  function handleChange(event) {
    setDraft(event.target.value);
    if (error !== '') {
      setError('');
    }
  }

  function handleKeyDown(event) {
    // Escape abandons the edit outright, error or not.
    if (event.key === 'Escape') {
      stopEditing();
    }
  }

  if (isEditing) {
    const inputId = `task-${task.id}-title`;
    const errorId = `${inputId}-error`;

    return (
      <li className="task task--editing">
        <form className="task__form" onSubmit={handleSubmit}>
          <label className="visually-hidden" htmlFor={inputId}>
            Task title
          </label>
          <input
            id={inputId}
            ref={inputRef}
            className="task__input"
            type="text"
            value={draft}
            aria-invalid={error !== ''}
            aria-describedby={error === '' ? undefined : errorId}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          <button className="button button--primary" type="submit">
            Save
          </button>
          <button className="button" type="button" onClick={stopEditing}>
            Cancel
          </button>

          {error !== '' && (
            <p className="task__error" id={errorId} role="alert">
              {error}
            </p>
          )}
        </form>
      </li>
    );
  }

  return (
    <li className={task.completed ? 'task task--completed' : 'task'}>
      {/* Wrapping the title in the label makes the whole text a click target
          for the checkbox, which is both convenient and required for the
          checkbox to have an accessible name. */}
      <label className="task__toggle">
        <input type="checkbox" checked={task.completed} onChange={() => onToggle(task.id)} />
        <span className="task__title">{task.title}</span>
      </label>

      <div className="task__actions">
        <button className="button" type="button" onClick={startEditing}>
          Edit
        </button>
        <button className="button button--danger" type="button" onClick={() => onDelete(task.id)}>
          Delete
        </button>
      </div>
    </li>
  );
}
