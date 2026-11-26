import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Task } from "../types/task";
import { taskRepository } from "../repositories/taskRepository";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import { TaskFormDialog } from "../components/TaskFormDialog";
import "./TaskDetailsPage.scss";

export const TaskDetailsPage: React.FC = () => {
  const { taskId } = useParams<{ taskId: string }>();
  const numericId = Number(taskId);

  const { isAuthenticated } = useAuth();
  const { tasks, updateTask, deleteTask, isSubmitting } = useTaskContext();
  const navigate = useNavigate();

  const [fetchedTask, setFetchedTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    numericId <= 254 && !Number.isNaN(numericId)
  );
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState<number>(0);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useEffect(() => {
    if (Number.isNaN(numericId) || numericId <= 0 || numericId > 254) {
      return;
    }

    const controller = new AbortController();

    async function loadTask() {
      setIsLoading(true);
      setError(null);
      try {
        const result = await taskRepository.getById(
          numericId,
          controller.signal
        );
        setFetchedTask(result);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Не вдалося завантажити завдання";
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadTask();

    return () => controller.abort();
  }, [numericId, reloadCount]);

  const localTask = tasks.find((t) => t.id === numericId) ?? null;
  const task: Task | null =
    numericId > 254
      ? localTask
      : fetchedTask
      ? localTask
        ? {
            ...fetchedTask,
            title: localTask.title,
            completed: localTask.completed,
            description: localTask.description,
            category: localTask.category,
            priority: localTask.priority,
            createdBy: localTask.createdBy,
            createdAt: localTask.createdAt,
          }
        : fetchedTask
      : null;

  const handleOpenEdit = () => {
    if (!isAuthenticated) {
      void navigate("/login", { state: { from: `/tasks/${numericId}` } });
      return;
    }
    setIsEditOpen(true);
  };

  const handleDeleteClick = () => {
    if (!isAuthenticated) {
      void navigate("/login", { state: { from: `/tasks/${numericId}` } });
      return;
    }
    setIsConfirmingDelete(true);
  };

  const handleConfirmDelete = async () => {
    try {
      await deleteTask(numericId);
      void navigate("/tasks");
    } catch {}
  };

  const priorityLabels = {
    low: "Низький",
    medium: "Середній",
    high: "Високий",
  };

  if (Number.isNaN(numericId) || numericId <= 0) {
    return (
      <div className="task-details-page__state">
        <p>Некоректний ідентифікатор завдання.</p>
        <Link to="/tasks" className="task-details-page__back-link">
          ← До списку завдань
        </Link>
      </div>
    );
  }

  return (
    <section className="task-details-page">
      <div className="task-details-page__nav">
        <Link to="/tasks" className="task-details-page__back-link">
          ← Назад до списку
        </Link>
      </div>

      {isLoading && (
        <div className="task-details-page__state">
          <p>Loading...</p>
        </div>
      )}

      {error && (
        <div className="task-details-page__state task-details-page__state--error">
          <p>Помилка завантаження ({error}).</p>
          <button
            type="button"
            className="task-details-page__btn"
            onClick={() => setReloadCount((c) => c + 1)}
          >
            Спробувати ще
          </button>
        </div>
      )}

      {!isLoading && !error && !task && (
        <div className="task-details-page__state">
          <p>Завдання не знайдено.</p>
        </div>
      )}

      {!isLoading && !error && task && (
        <article className="task-details-page__card">
          <div className="task-details-page__header">
            <h2 className="task-details-page__title">
              #{task.id} — {task.title}
            </h2>
            <span className="task-details-page__status">
              {task.completed ? "Виконано" : "У процесі"}
            </span>
          </div>

          <div className="task-details-page__grid">
            <div className="task-details-page__row">
              <span className="task-details-page__label">Опис:</span>
              <span className="task-details-page__value">
                {task.description || "Опис відсутній"}
              </span>
            </div>

            <div className="task-details-page__row">
              <span className="task-details-page__label">Категорія:</span>
              <span className="task-details-page__value">{task.category}</span>
            </div>

            <div className="task-details-page__row">
              <span className="task-details-page__label">Пріоритет:</span>
              <span className="task-details-page__value">
                {priorityLabels[task.priority]}
              </span>
            </div>

            <div className="task-details-page__row">
              <span className="task-details-page__label">Створив:</span>
              <span className="task-details-page__value">{task.createdBy}</span>
            </div>

            <div className="task-details-page__row">
              <span className="task-details-page__label">Дата створення:</span>
              <span className="task-details-page__value">{task.createdAt}</span>
            </div>
          </div>

          <div className="task-details-page__actions">
            {isConfirmingDelete ? (
              <>
                <button
                  type="button"
                  className="task-details-page__btn task-details-page__btn--primary"
                  onClick={() => void handleConfirmDelete()}
                >
                  Підтвердити видалення
                </button>
                <button
                  type="button"
                  className="task-details-page__btn"
                  onClick={() => setIsConfirmingDelete(false)}
                >
                  Скасувати
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="task-details-page__btn task-details-page__btn--primary"
                  onClick={handleOpenEdit}
                >
                  Редагувати
                </button>
                <button
                  type="button"
                  className="task-details-page__btn"
                  onClick={handleDeleteClick}
                >
                  Видалити
                </button>
              </>
            )}
          </div>

          <TaskFormDialog
            open={isEditOpen}
            mode="edit"
            task={task}
            isSubmitting={isSubmitting}
            onClose={() => setIsEditOpen(false)}
            onSubmit={(data) => updateTask(task.id, data)}
          />
        </article>
      )}
    </section>
  );
};
