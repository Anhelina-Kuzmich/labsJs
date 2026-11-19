import React from "react";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskFilters.scss";

export const TaskFilters: React.FC = () => {
  const { filter, setFilter, counts, clearCompleted, resetTasks } =
    useTaskContext();

  return (
    <div className="task-filters">
      <div className="task-filters__group">
        <button
          type="button"
          className={`task-filters__button ${
            filter === "all" ? "task-filters__button--active" : ""
          }`}
          onClick={() => setFilter("all")}
        >
          Всі <span className="task-filters__badge">{counts.all}</span>
        </button>

        <button
          type="button"
          className={`task-filters__button ${
            filter === "active" ? "task-filters__button--active" : ""
          }`}
          onClick={() => setFilter("active")}
        >
          Не виконані{" "}
          <span className="task-filters__badge">{counts.active}</span>
        </button>

        <button
          type="button"
          className={`task-filters__button ${
            filter === "completed" ? "task-filters__button--active" : ""
          }`}
          onClick={() => setFilter("completed")}
        >
          Виконані{" "}
          <span className="task-filters__badge">{counts.completed}</span>
        </button>
      </div>

      <div className="task-filters__actions">
        {counts.completed > 0 && (
          <button
            type="button"
            className="task-filters__button task-filters__button--action"
            onClick={clearCompleted}
            title="Очистити всі виконані завдання з можливістю скасування"
          >
            Очистити виконані
          </button>
        )}

        <button
          type="button"
          className="task-filters__button task-filters__button--action"
          onClick={resetTasks}
          title="Скинути дані до початкового стану"
        >
          Скинути
        </button>
      </div>
    </div>
  );
};
