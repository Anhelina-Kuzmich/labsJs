import React, { useEffect, useState } from "react";
import type { Task } from "../types/task";
import { taskRepository } from "../repositories/taskRepository";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskDetails.scss";

interface TaskDetailsViewProps {
  taskId: number;
  onClose: () => void;
}

const TaskDetailsView: React.FC<TaskDetailsViewProps> = ({
  taskId,
  onClose,
}) => {
  const { tasks } = useTaskContext();

  const [details, setDetails] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(taskId <= 254);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState<number>(0);

  useEffect(() => {
    if (taskId > 254) {
      return;
    }

    const controller = new AbortController();

    async function loadDetails() {
      setIsLoading(true);
      setError(null);

      try {
        const fetchedTask = await taskRepository.getById(
          taskId,
          controller.signal
        );
        setDetails(fetchedTask);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Не вдалося завантажити деталі";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadDetails();

    return () => controller.abort();
  }, [taskId, reloadCount]);

  const localTask = tasks.find((t) => t.id === taskId) ?? null;
  const displayTask: Task | null =
    taskId > 254
      ? localTask
      : details
      ? localTask
        ? {
            ...details,
            title: localTask.title,
            completed: localTask.completed,
            description: localTask.description,
            category: localTask.category,
            priority: localTask.priority,
          }
        : details
      : null;

  const priorityLabels = {
    low: "Низький",
    medium: "Середній",
    high: "Високий",
  };

  return (
    <aside className="task-details" aria-label="Деталі завдання">
      <div className="task-details__header">
        <h2 className="task-details__heading">Деталі завдання #{taskId}</h2>
        <button
          type="button"
          className="task-details__close-btn"
          onClick={onClose}
        >
          Закрити
        </button>
      </div>

      {isLoading && (
        <p className="task-details__status">Завантаження деталей...</p>
      )}

      {error && (
        <div className="task-details__error">
          <span>Помилка завантаження: {error}</span>
          <button
            type="button"
            className="task-details__retry-btn"
            onClick={() => setReloadCount((c) => c + 1)}
          >
            Спробувати ще
          </button>
        </div>
      )}

      {!isLoading && !error && displayTask && (
        <div className="task-details__body">
          <div className="task-details__row">
            <span className="task-details__label">Назва:</span>
            <span className="task-details__value">{displayTask.title}</span>
          </div>

          <div className="task-details__row">
            <span className="task-details__label">Опис:</span>
            <span className="task-details__value">
              {displayTask.description || "Опис відсутній"}
            </span>
          </div>

          <div className="task-details__row">
            <span className="task-details__label">Категорія:</span>
            <span className="task-details__value">{displayTask.category}</span>
          </div>

          <div className="task-details__row">
            <span className="task-details__label">Пріоритет:</span>
            <span className="task-details__value">
              {priorityLabels[displayTask.priority]}
            </span>
          </div>

          <div className="task-details__row">
            <span className="task-details__label">Статус:</span>
            <span className="task-details__value">
              {displayTask.completed ? "Виконано" : "У процесі"}
            </span>
          </div>
        </div>
      )}
    </aside>
  );
};

export const TaskDetails: React.FC = () => {
  const { selectedTaskId, setSelectedTaskId } = useTaskContext();

  if (selectedTaskId === null) return null;

  return (
    <TaskDetailsView
      key={selectedTaskId}
      taskId={selectedTaskId}
      onClose={() => setSelectedTaskId(null)}
    />
  );
};
