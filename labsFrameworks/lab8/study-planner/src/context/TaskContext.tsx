import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import type { Task, TaskDraft, TaskFilter } from "../types/task";
import type { ToastMessage } from "../types/toast";
import { taskRepository } from "../repositories/taskRepository";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useDebounce } from "../hooks/useDebounce";
import { TaskContext } from "./task-context";
import type { TaskContextValue } from "./task-context";

export type { TaskContextValue };

const ITEMS_PER_PAGE = 10;

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState<number>(0);

  const [page, setPage] = useState<number>(1);
  const [filter, setFilter] = useLocalStorage<TaskFilter>(
    "study_planner_filter_v2",
    "all"
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const debouncedSearch = useDebounce(searchQuery, 300);

  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const clearToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback((msg: Omit<ToastMessage, "id">) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ ...msg, id: Date.now().toString() });

    const duration = msg.duration ?? 3000;
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, duration);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const skip = (page - 1) * ITEMS_PER_PAGE;

    async function fetchTasks() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await taskRepository.getAll(
          ITEMS_PER_PAGE,
          skip,
          controller.signal
        );
        setTasks(result.items);
        setTotalItems(result.total);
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

    void fetchTasks();

    return () => controller.abort();
  }, [page, reloadTrigger]);

  useEffect(() => {
    const activeCount = tasks.filter((t) => !t.completed).length;
    document.title = `Планер — ${activeCount} активних на сторінці`;
  }, [tasks]);

  const retryFetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

  const addTask = useCallback(
    async (data: TaskDraft) => {
      setIsSubmitting(true);
      try {
        const createdTask = await taskRepository.create(data);
        setTasks((prev) => [createdTask, ...prev]);
        setTotalItems((prev) => prev + 1);
        showToast({
          message: `Завдання «${createdTask.title}» створено!`,
          type: "success",
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Помилка створення завдання";
        showToast({ message, type: "error", duration: 4000 });
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [showToast]
  );

  const updateTask = useCallback(
    async (id: number, data: TaskDraft) => {
      setIsSubmitting(true);
      try {
        if (id <= 254) {
          await taskRepository.update(id, { title: data.title });
        }

        setTasks((prev) =>
          prev.map((task) => (task.id === id ? { ...task, ...data } : task))
        );
        setEditingTask(null);
        showToast({
          message: `Завдання «${data.title}» оновлено!`,
          type: "success",
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Не вдалося оновити завдання";
        showToast({ message, type: "error", duration: 4000 });
        throw err;
      } finally {
        setIsSubmitting(false);
      }
    },
    [showToast]
  );

  const toggleTask = useCallback(
    async (id: number) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      const nextCompleted = !target.completed;

      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: nextCompleted } : t))
      );

      try {
        if (id <= 254) {
          await taskRepository.update(id, { completed: nextCompleted });
        }
      } catch (err) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === id ? { ...t, completed: target.completed } : t
          )
        );
        const message =
          err instanceof Error ? err.message : "Не вдалося змінити статус";
        showToast({ message, type: "error", duration: 4000 });
      }
    },
    [tasks, showToast]
  );

  const deleteTask = useCallback(
    async (id: number) => {
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      try {
        if (id <= 254) {
          await taskRepository.delete(id);
        }

        setTasks((prev) => prev.filter((t) => t.id !== id));
        setTotalItems((prev) => Math.max(0, prev - 1));
        if (selectedTaskId === id) setSelectedTaskId(null);
        if (editingTask?.id === id) setEditingTask(null);

        showToast({
          message: `Завдання «${target.title}» видалено`,
          type: "info",
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Помилка видалення завдання";
        showToast({ message, type: "error", duration: 4000 });
      }
    },
    [tasks, selectedTaskId, editingTask, showToast]
  );

  const filteredTasks = useMemo(() => {
    const normalizedQuery = debouncedSearch.trim().toLowerCase();

    return tasks.filter((task) => {
      if (filter === "active" && task.completed) return false;
      if (filter === "completed" && !task.completed) return false;

      if (normalizedQuery) {
        const matchTitle = task.title.toLowerCase().includes(normalizedQuery);
        const matchCategory = task.category
          .toLowerCase()
          .includes(normalizedQuery);
        return matchTitle || matchCategory;
      }

      return true;
    });
  }, [tasks, filter, debouncedSearch]);

  const counts = useMemo(() => {
    const all = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    return {
      all,
      active: all - completed,
      completed,
    };
  }, [tasks]);

  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));

  const contextValue = useMemo<TaskContextValue>(
    () => ({
      tasks,
      filteredTasks,
      totalItems,
      isLoading,
      error,
      retryFetch,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages,
      setPage,
      filter,
      setFilter,
      searchQuery,
      setSearchQuery,
      counts,
      selectedTaskId,
      setSelectedTaskId,
      editingTask,
      setEditingTask,
      isSubmitting,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      toast,
      clearToast,
    }),
    [
      tasks,
      filteredTasks,
      totalItems,
      isLoading,
      error,
      retryFetch,
      page,
      totalPages,
      filter,
      setFilter,
      searchQuery,
      counts,
      selectedTaskId,
      editingTask,
      isSubmitting,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      toast,
      clearToast,
    ]
  );

  return (
    <TaskContext.Provider value={contextValue}>{children}</TaskContext.Provider>
  );
};
