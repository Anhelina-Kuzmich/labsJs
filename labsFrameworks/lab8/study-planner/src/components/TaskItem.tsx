import React from 'react';
import type { Task } from '../types/task';
import './TaskItem.scss';

interface TaskItemProps {
  task: Task;
  onToggleStatus: (id: number) => void;
  onDeleteTask: (id: number) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleStatus,
  onDeleteTask,
}) => {
  const priorityLabels = {
    low: 'Низький',
    medium: 'Середній',
    high: 'Високий',
  };

  return (
    <li className={`task-item ${task.completed ? 'task-item--completed' : ''}`}>
      <div className="task-item__content">
        <div className="task-item__header-row">
          <h3 className="task-item__title">{task.title}</h3>
          <span className={`task-item__badge task-item__badge--priority-${task.priority}`}>
            {priorityLabels[task.priority]}
          </span>
          <span className="task-item__badge task-item__badge--category">
            {task.category}
          </span>
        </div>

        {task.description && (
          <p className="task-item__description">{task.description}</p>
        )}
      </div>

      <div className="task-item__actions">
        <button
          type="button"
          className={`task-item__btn ${
            task.completed ? 'task-item__btn--reopen' : 'task-item__btn--complete'
          }`}
          onClick={() => onToggleStatus(task.id)}
        >
          {task.completed ? 'Повернути' : 'Виконано'}
        </button>

        <button
          type="button"
          className="task-item__btn task-item__btn--delete"
          onClick={() => onDeleteTask(task.id)}
        >
          Видалити
        </button>
      </div>
    </li>
  );
};
