import React, { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import type { TaskFilter, TaskPriority } from "../types/task";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import { useDebounce } from "../hooks/useDebounce";
import { TaskList } from "../components/TaskList";
import { Pagination } from "../components/Pagination";
import { TaskFormDialog } from "../components/TaskFormDialog";
import "./TasksPage.scss";

export const TasksPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const { tasks, counts, addTask, isSubmitting } = useTaskContext();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const statusParam =
    (searchParams.get("status") as TaskFilter | null) ?? "all";
  const priorityParam =
    (searchParams.get("priority") as TaskPriority | "all" | null) ?? "all";
  const queryParam = searchParams.get("q") ?? "";
  const debouncedQuery = useDebounce(queryParam, 300);

  const updateQueryParam = (
    key: string,
    value: string,
    defaultValue: string
  ) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredTasks = useMemo(() => {
    const normalizedQuery = debouncedQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      if (statusParam === "active" && task.completed) return false;
      if (statusParam === "completed" && !task.completed) return false;
      if (priorityParam !== "all" && task.priority !== priorityParam)
        return false;

      if (normalizedQuery) {
        const matchTitle = task.title.toLowerCase().includes(normalizedQuery);
        const matchCategory = task.category
          .toLowerCase()
          .includes(normalizedQuery);
        return matchTitle || matchCategory;
      }

      return true;
    });
  }, [tasks, statusParam, priorityParam, debouncedQuery]);

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      void navigate("/login", { state: { from: "/tasks" } });
      return;
    }
    setIsCreateOpen(true);
  };

  return (
    <section className="tasks-page">
      <div className="tasks-page__top-bar">
        <div>
          <h2 className="tasks-page__heading">Список завдань</h2>
          <p className="tasks-page__sub">
            Виконано на сторінці: {counts.completed} з {counts.all}
          </p>
        </div>

        <button
          type="button"
          className="tasks-page__add-btn"
          onClick={handleOpenCreate}
          title="Додати нове завдання"
        >
          + Додати завдання
        </button>
      </div>

      <div className="tasks-page__controls">
        <div className="tasks-page__filters">
          <button
            type="button"
            className={`tasks-page__filter-btn ${
              statusParam === "all" ? "tasks-page__filter-btn--active" : ""
            }`}
            onClick={() => updateQueryParam("status", "all", "all")}
          >
            Всі ({counts.all})
          </button>

          <button
            type="button"
            className={`tasks-page__filter-btn ${
              statusParam === "active" ? "tasks-page__filter-btn--active" : ""
            }`}
            onClick={() => updateQueryParam("status", "active", "all")}
          >
            Активні ({counts.active})
          </button>

          <button
            type="button"
            className={`tasks-page__filter-btn ${
              statusParam === "completed"
                ? "tasks-page__filter-btn--active"
                : ""
            }`}
            onClick={() => updateQueryParam("status", "completed", "all")}
          >
            Виконані ({counts.completed})
          </button>
        </div>

        <div className="tasks-page__query-inputs">
          <select
            className="tasks-page__select"
            value={priorityParam}
            onChange={(e) =>
              updateQueryParam("priority", e.target.value, "all")
            }
            aria-label="Фільтр за пріоритетом"
          >
            <option value="all">Усі пріоритети</option>
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>

          <input
            type="text"
            className="tasks-page__search"
            placeholder="Пошук у URL..."
            value={queryParam}
            onChange={(e) => updateQueryParam("q", e.target.value, "")}
            aria-label="Пошук завдань"
          />
        </div>
      </div>

      <TaskList items={filteredTasks} />

      <Pagination />

      <TaskFormDialog
        open={isCreateOpen}
        mode="create"
        isSubmitting={isSubmitting}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={addTask}
      />
    </section>
  );
};
