import React from "react";
import type { Task } from "../types/task";
import { useTaskContext } from "../hooks/useTaskContext";
import { TaskItem } from "./TaskItem";
import "./TaskList.scss";

interface TaskListProps {
  items: Task[];
}

export const TaskList: React.FC<TaskListProps> = ({ items }) => {
  const { isLoading, error, retryFetch } = useTaskContext();

  if (isLoading) {
    return (
      <div className="task-list__state">
        <p className="task-list__state-title">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="task-list__state task-list__state--error">
        <p className="task-list__state-title">
          Помилка завантаження ({error}).
        </p>
        <button
          type="button"
          className="task-list__retry-btn"
          onClick={retryFetch}
        >
          Спробувати ще
        </button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="task-list__state">
        <p className="task-list__state-title">Завдань не знайдено.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {items.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
};
