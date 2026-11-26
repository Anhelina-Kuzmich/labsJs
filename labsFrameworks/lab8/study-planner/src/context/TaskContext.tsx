import React, {
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import type { Task, TaskDraft } from "../types/task";
import type { ToastMessage } from "../types/toast";
import { taskRepository } from "../repositories/taskRepository";
import { useAuth } from "../hooks/useAuth";
import { TaskContext } from "./task-context";
import type { TaskContextValue } from "./task-context";

export type { TaskContextValue };

const ITEMS_PER_PAGE = 10;

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated, user } = useAuth();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTrigger, setReloadTrigger] = useState<number>(0);

  const [page, setPage] = useState<number>(1);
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

  const ensureAuthorized = useCallback(() => {
    if (!isAuthenticated || !user) {
      const authError = new Error(
        "Необхідна авторизація для виконання цієї дії"
      );
      showToast({ message: authError.message, type: "error", duration: 3500 });
      throw authError;
    }
  }, [isAuthenticated, user, showToast]);

  const addTask = useCallback(
    async (data: TaskDraft) => {
      ensureAuthorized();
      setIsSubmitting(true);
      try {
        const createdTask = await taskRepository.create(data, user!.username);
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
    [ensureAuthorized, user, showToast]
  );

  const updateTask = useCallback(
    async (id: number, data: TaskDraft) => {
      ensureAuthorized();
      setIsSubmitting(true);
      try {
        if (id <= 254) {
          await taskRepository.update(id, { title: data.title });
        }

        setTasks((prev) =>
          prev.map((task) => (task.id === id ? { ...task, ...data } : task))
        );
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
    [ensureAuthorized, showToast]
  );

  const toggleTask = useCallback(
    async (id: number) => {
      ensureAuthorized();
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
    [ensureAuthorized, tasks, showToast]
  );

  const deleteTask = useCallback(
    async (id: number) => {
      ensureAuthorized();
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      try {
        if (id <= 254) {
          await taskRepository.delete(id);
        }

        setTasks((prev) => prev.filter((t) => t.id !== id));
        setTotalItems((prev) => Math.max(0, prev - 1));

        showToast({
          message: `Завдання «${target.title}» видалено`,
          type: "info",
        });
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Помилка видалення завдання";
        showToast({ message, type: "error", duration: 4000 });
        throw err;
      }
    },
    [ensureAuthorized, tasks, showToast]
  );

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
      totalItems,
      isLoading,
      error,
      retryFetch,
      page,
      limit: ITEMS_PER_PAGE,
      totalPages,
      setPage,
      counts,
      isSubmitting,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      toast,
      showToast,
      clearToast,
    }),
    [
      tasks,
      totalItems,
      isLoading,
      error,
      retryFetch,
      page,
      totalPages,
      counts,
      isSubmitting,
      addTask,
      updateTask,
      toggleTask,
      deleteTask,
      toast,
      showToast,
      clearToast,
    ]
  );

  return (
    <TaskContext.Provider value={contextValue}>{children}</TaskContext.Provider>
  );
};
