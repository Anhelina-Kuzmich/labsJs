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
      <div className="task-item__main">
        <h3 className="task-item__title">{task.title}</h3>

        {task.description && (
          <p className="task-item__description">{task.description}</p>
        )}

        <div className="task-item__meta">
          <span className="task-item__tag">{task.category}</span>
          <span className="task-item__tag task-item__tag--priority">
            {priorityLabels[task.priority]}
          </span>
        </div>
      </div>

      <div className="task-item__actions">
        <button
          type="button"
          className="task-item__btn"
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
