import React from "react";
import type { Task } from "../types/task";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskItem.scss";

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const { toggleTask, requestDelete, undoDelete, setEditingTask } =
    useTaskContext();

  const priorityLabels = {
    low: "Низький",
    medium: "Середній",
    high: "Високий",
  };

  const isPending = Boolean(task.isPendingDelete);

  return (
    <li
      className={`task-item ${task.completed ? "task-item--completed" : ""} ${
        isPending ? "task-item--pending" : ""
      }`}
    >
      <div className="task-item__main">
        <h3 className="task-item__title">
          {task.title}
          {isPending && (
            <span className="task-item__pending-label">
              {" "}
              (Буде видалено...)
            </span>
          )}
        </h3>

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
        {isPending ? (
          <button
            type="button"
            className="task-item__btn task-item__btn--undo"
            onClick={() => undoDelete(task.id)}
          >
            Скасувати
          </button>
        ) : (
          <>
            <button
              type="button"
              className="task-item__btn"
              onClick={() => toggleTask(task.id)}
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
              onClick={() => requestDelete(task.id)}
            >
              Видалити
            </button>
          </>
        )}
      </div>
    </li>
  );
};
