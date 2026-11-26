import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import type { Task } from "../types/task";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskItem.scss";

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const { isAuthenticated } = useAuth();
  const { toggleTask, deleteTask } = useTaskContext();
  const navigate = useNavigate();

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  const priorityLabels = {
    low: "Низький",
    medium: "Середній",
    high: "Високий",
  };

  const handleToggle = () => {
    if (!isAuthenticated) {
      void navigate("/login", { state: { from: "/tasks" } });
      return;
    }
    void toggleTask(task.id);
  };

  const handleDeleteClick = () => {
    if (!isAuthenticated) {
      void navigate("/login", { state: { from: "/tasks" } });
      return;
    }
    setIsConfirmingDelete(true);
  };

  return (
    <li className={`task-item ${task.completed ? "task-item--completed" : ""}`}>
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
            <Link to={`/tasks/${task.id}`} className="task-item__btn">
              Деталі
            </Link>

            <button
              type="button"
              className="task-item__btn"
              onClick={handleToggle}
            >
              {task.completed ? "Повернути" : "Виконано"}
            </button>

            <button
              type="button"
              className="task-item__btn task-item__btn--delete"
              onClick={handleDeleteClick}
            >
              Видалити
            </button>
          </>
        )}
      </div>
    </li>
  );
};
