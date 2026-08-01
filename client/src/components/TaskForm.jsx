import { useState } from 'react';

/**
 * The "add a task" form.
 *
 * The input is *controlled*: React state holds the value and the DOM merely
 * reflects it. That makes clearing the field after submit an ordinary state
 * update rather than DOM manipulation.
 *
 * @param {{ onAdd: (title: string) => void }} props
 */
export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    // A form submit navigates the page by default, which would throw away all
    // in-memory state. Single-page apps must opt out of it explicitly.
    event.preventDefault();

    const trimmed = title.trim();
    if (trimmed === '') {
      setError('A task needs a title.');
      return;
    }

    onAdd(trimmed);
    setTitle('');
    setError('');
  }

  function handleChange(event) {
    setTitle(event.target.value);
    // Clear the complaint as soon as the user acts on it; a stale error next to
    // a now-valid field is worse than no error at all.
    if (error !== '') {
      setError('');
    }
  }

  const errorId = 'new-task-error';

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <label className="task-form__label" htmlFor="new-task">
        New task
      </label>

      <div className="task-form__row">
        <input
          id="new-task"
          className="task-form__input"
          type="text"
          value={title}
          placeholder="What needs doing?"
          aria-invalid={error !== ''}
          aria-describedby={error === '' ? undefined : errorId}
          onChange={handleChange}
        />
        <button className="button button--primary" type="submit">
          Add
        </button>
      </div>

      {/* role="alert" makes a screen reader announce the message when it
          appears, rather than only when focus happens to reach it. */}
      {error !== '' && (
        <p className="task-form__error" id={errorId} role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
