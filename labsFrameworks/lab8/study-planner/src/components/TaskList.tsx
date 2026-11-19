import React from "react";
import { useTaskContext } from "../hooks/useTaskContext";
import { TaskItem } from "./TaskItem";
import "./TaskList.scss";

export const TaskList: React.FC = () => {
  const { filteredTasks, counts } = useTaskContext();

  if (counts.all === 0) {
    return (
      <div className="task-list__empty">
        <p className="task-list__empty-title">Завдань поки немає.</p>
        <p className="task-list__empty-subtitle">
          Додайте перше навчальне завдання.
        </p>
      </div>
    );
  }

  if (filteredTasks.length === 0) {
    return (
      <div className="task-list__empty">
        <p className="task-list__empty-title">За цим фільтром завдань немає.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {filteredTasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
};
