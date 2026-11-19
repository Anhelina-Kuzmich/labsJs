import React, { useState } from "react";
import type { Task } from "../types/task";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskItem.scss";

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const {
    toggleTask,
    deleteTask,
    setEditingTask,
    selectedTaskId,
    setSelectedTaskId,
  } = useTaskContext();

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const priorityLabels = {
    low: "Низький",
    medium: "Середній",
    high: "Високий",
  };

  const isSelected = selectedTaskId === task.id;

  return (
    <li
      className={`task-item ${task.completed ? "task-item--completed" : ""} ${
        isSelected ? "task-item--selected" : ""
      }`}
    >
      <div className="task-item__main">
        <h3 className="task-item__title">{task.title}</h3>

        {task.description && (
          <p className="task-item__description">{task.description}</p>
        )}

        <div className="task-item__meta">
          <span className="task-item__tag">ID: {task.id}</span>
          <span className="task-item__tag">{task.category}</span>
          <span className="task-item__tag task-item__tag--priority">
            {priorityLabels[task.priority]}
          </span>
        </div>
      </div>

      <div className="task-item__actions">
        {isConfirmingDelete ? (
          <>
            <button
              type="button"
              className="task-item__btn task-item__btn--confirm"
              onClick={() => void deleteTask(task.id)}
            >
              Підтвердити
            </button>
            <button
              type="button"
              className="task-item__btn"
              onClick={() => setIsConfirmingDelete(false)}
            >
              Ні
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              className="task-item__btn"
              onClick={() => setSelectedTaskId(isSelected ? null : task.id)}
            >
              {isSelected ? "Сховати" : "Деталі"}
            </button>

            <button
              type="button"
              className="task-item__btn"
              onClick={() => void toggleTask(task.id)}
            >
              {task.completed ? "Повернути" : "Виконано"}
            </button>

            <button
              type="button"
              className="task-item__btn"
              onClick={() => setEditingTask(task)}
            >
              Редагувати
            </button>

            <button
              type="button"
              className="task-item__btn task-item__btn--delete"
              onClick={() => setIsConfirmingDelete(true)}
            >
              Видалити
            </button>
          </>
        )}
      </div>
    </li>
  );
};
