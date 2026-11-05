import React from 'react';
import './TaskStats.scss';

interface TaskStatsProps {
  totalCount: number;
  completedCount: number;
  activeCount: number;
}

export const TaskStats: React.FC<TaskStatsProps> = ({
  totalCount,
  completedCount,
  activeCount,
}) => {
  return (
    <section className="task-stats">
      <div className="task-stats__card">
        <span className="task-stats__label">Усього завдань</span>
        <span className="task-stats__value">{totalCount}</span>
      </div>
      <div className="task-stats__card">
        <span className="task-stats__label">У процесі</span>
        <span className="task-stats__value task-stats__value--active">{activeCount}</span>
      </div>
      <div className="task-stats__card">
        <span className="task-stats__label">Виконано</span>
        <span className="task-stats__value task-stats__value--completed">{completedCount}</span>
      </div>
    </section>
  );
};
