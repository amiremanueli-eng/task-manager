import TaskItem from './TaskItem.jsx';

/**
 * Renders the visible tasks, or an explanation of why there are none.
 *
 * `totalCount` is the size of the unfiltered list. It exists only to tell the
 * two empty states apart — without it this component cannot distinguish "you
 * have no tasks" from "your filter matched nothing", and would have to guess.
 *
 * @param {{
 *   tasks: import('../lib/tasks.js').Task[],
 *   totalCount: number,
 *   onToggle: (id: string) => void,
 *   onRename: (id: string, title: string) => void,
 *   onDelete: (id: string) => void,
 * }} props
 */
export default function TaskList({ tasks, totalCount, onToggle, onRename, onDelete }) {
  if (tasks.length === 0) {
    // Two different situations that must not be described the same way. Saying
    // "no tasks match the current filter" to someone who has simply deleted
    // everything sends them looking for a filter that is not set.
    return (
      <p className="task-list__empty">
        {totalCount === 0
          ? 'No tasks yet. Add your first one above.'
          : 'No tasks match the current filter.'}
      </p>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        // The key is the task id, never the array index. React uses the key to
        // decide which DOM node and which component state belong to which
        // item; with index keys, deleting the first task would hand its
        // half-finished edit to the task that moved up into its place.
        <TaskItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onRename={onRename}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
