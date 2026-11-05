import React from 'react';
import type { TaskFilter } from '../types/task';
import './TaskFilters.scss';

interface TaskFiltersProps {
  currentFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  currentFilter,
  onFilterChange,
  counts,
}) => {
  return (
    <div className="task-filters">
      <button
        type="button"
        className={`task-filters__button ${
          currentFilter === 'all' ? 'task-filters__button--active' : ''
        }`}
        onClick={() => onFilterChange('all')}
      >
        Всі <span className="task-filters__badge">{counts.all}</span>
      </button>

      <button
        type="button"
        className={`task-filters__button ${
          currentFilter === 'active' ? 'task-filters__button--active' : ''
        }`}
        onClick={() => onFilterChange('active')}
      >
        Не виконані <span className="task-filters__badge">{counts.active}</span>
      </button>

      <button
        type="button"
        className={`task-filters__button ${
          currentFilter === 'completed' ? 'task-filters__button--active' : ''
        }`}
        onClick={() => onFilterChange('completed')}
      >
        Виконані <span className="task-filters__badge">{counts.completed}</span>
      </button>
    </div>
  );
};
