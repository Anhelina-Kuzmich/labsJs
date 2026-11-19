import React from "react";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskStats.scss";

export const TaskStats: React.FC = () => {
  const { counts } = useTaskContext();

  return (
    <section className="task-stats">
      <div className="task-stats__card">
        <span className="task-stats__label">Усього:</span>
        <span className="task-stats__value">{counts.all}</span>
      </div>
      <div className="task-stats__card">
        <span className="task-stats__label">У процесі:</span>
        <span className="task-stats__value task-stats__value--active">
          {counts.active}
        </span>
      </div>
      <div className="task-stats__card">
        <span className="task-stats__label">Виконано:</span>
        <span className="task-stats__value task-stats__value--completed">
          {counts.completed}
        </span>
      </div>
    </section>
  );
};
