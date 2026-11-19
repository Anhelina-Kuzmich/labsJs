import React, {
  useReducer,
  useEffect,
  useRef,
  useState,
  useMemo,
  useCallback,
} from "react";
import type { Task, TaskDraft, TaskFilter } from "../types/task";
import type { ToastMessage } from "../types/toast";
import { taskReducer } from "../reducers/taskReducer";
import { initialTasks } from "../data/initialTasks";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { TaskContext } from "./task-context";
import type { TaskContextValue } from "./task-context";

export type { TaskContextValue };

const STORAGE_KEY = "study_planner_tasks_v1";

function loadInitialTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialTasks;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((t: Task) => ({ ...t, isPendingDelete: false }));
    }
    return initialTasks;
  } catch (e) {
    console.error("Не вдалося розпарсити tasks з localStorage:", e);
    return initialTasks;
  }
}

export const TaskProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [tasks, dispatch] = useReducer(taskReducer, [], loadInitialTasks);
  const [filter, setFilter] = useLocalStorage<TaskFilter>(
    "study_planner_filter_v1",
    "all"
  );
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const deleteTimersRef = useRef(new Map<number, number>());
  const clearCompletedTimerRef = useRef<number | null>(null);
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
    const newToast: ToastMessage = { ...msg, id: Date.now().toString() };
    setToast(newToast);

    const duration = msg.duration ?? 3000;
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, duration);
  }, []);

  // Синхронізація tasks -> localStorage
  useEffect(() => {
    try {
      const cleanTasks = tasks.map(
        ({ isPendingDelete: _isPendingDelete, ...rest }) => rest
      );
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleanTasks));
    } catch (err) {
      console.error("Помилка синхронізації з localStorage:", err);
    }
  }, [tasks]);

  // Синхронізація document.title
  useEffect(() => {
    const activeTasksCount = tasks.filter((t) => !t.completed).length;
    document.title = `Планер — ${activeTasksCount} активних`;
  }, [tasks]);

  // Синхронізація між вкладками через storage event
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) {
        try {
          const syncedTasks = JSON.parse(event.newValue);
          if (Array.isArray(syncedTasks)) {
            dispatch({ type: "syncFromStorage", payload: syncedTasks });
          }
        } catch (e) {
          console.error("Помилка синхронізації між вкладками:", e);
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Очищення таймерів при розмонтуванні
  useEffect(() => {
    const timersMap = deleteTimersRef.current;
    return () => {
      timersMap.forEach((timerId) => window.clearTimeout(timerId));
      timersMap.clear();
      if (clearCompletedTimerRef.current !== null) {
        window.clearTimeout(clearCompletedTimerRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const addTask = useCallback(
    (data: TaskDraft) => {
      dispatch({ type: "add", payload: data });
      showToast({
        message: `Завдання «${data.title}» створено!`,
        type: "success",
        duration: 3000,
      });
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: number, data: TaskDraft) => {
      dispatch({ type: "update", payload: { id, data } });
      setEditingTask(null);
      showToast({
        message: `Завдання «${data.title}» оновлено!`,
        type: "success",
        duration: 3000,
      });
    },
    [showToast]
  );

  const toggleTask = useCallback((id: number) => {
    dispatch({ type: "toggle", payload: { id } });
  }, []);

  const undoDelete = useCallback(
    (id: number) => {
      const timersMap = deleteTimersRef.current;
      const timer = timersMap.get(id);
      if (timer !== undefined) {
        window.clearTimeout(timer);
        timersMap.delete(id);
      }
      dispatch({ type: "undoDelete", payload: { id } });
      clearToast();
    },
    [clearToast]
  );

  const requestDelete = useCallback(
    (id: number) => {
      const taskToDelete = tasks.find((t) => t.id === id);
      if (!taskToDelete) return;

      dispatch({ type: "requestDelete", payload: { id } });

      const timer = window.setTimeout(() => {
        dispatch({ type: "confirmDelete", payload: { id } });
        deleteTimersRef.current.delete(id);
        showToast({
          message: `Завдання «${taskToDelete.title}» остаточно видалено`,
          type: "info",
          duration: 2500,
        });
      }, 5000);

      deleteTimersRef.current.set(id, timer);

      showToast({
        message: `Завдання «${taskToDelete.title}» буде видалено через 5 сек...`,
        type: "warning",
        duration: 5000,
        showProgress: true,
        action: {
          label: "Скасувати",
          onClick: () => undoDelete(id),
        },
      });
    },
    [tasks, showToast, undoDelete]
  );

  const undoClearCompleted = useCallback(() => {
    if (clearCompletedTimerRef.current !== null) {
      window.clearTimeout(clearCompletedTimerRef.current);
      clearCompletedTimerRef.current = null;
    }
    dispatch({ type: "undoClearCompleted" });
    clearToast();
  }, [clearToast]);

  const clearCompleted = useCallback(() => {
    const completedTasksCount = tasks.filter((t) => t.completed).length;
    if (completedTasksCount === 0) return;

    dispatch({ type: "requestClearCompleted" });

    clearCompletedTimerRef.current = window.setTimeout(() => {
      dispatch({ type: "confirmClearCompleted" });
      clearCompletedTimerRef.current = null;
      showToast({
        message: `Видалено ${completedTasksCount} виконаних завдань`,
        type: "info",
        duration: 2500,
      });
    }, 5000);

    showToast({
      message: `Видалення ${completedTasksCount} завдань через 5 сек...`,
      type: "warning",
      duration: 5000,
      showProgress: true,
      action: {
        label: "Скасувати",
        onClick: undoClearCompleted,
      },
    });
  }, [tasks, showToast, undoClearCompleted]);

  const resetTasks = useCallback(() => {
    dispatch({ type: "reset", payload: initialTasks });
    setEditingTask(null);
    showToast({
      message: "Дані успішно скинуто до початкових!",
      type: "info",
      duration: 3000,
    });
  }, [showToast]);

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (filter === "active") return !task.completed;
      if (filter === "completed") return task.completed;
      return true;
    });
  }, [tasks, filter]);

  const counts = useMemo(
    () => ({
      all: totalCount,
      active: activeCount,
      completed: completedCount,
    }),
    [totalCount, activeCount, completedCount]
  );

  const contextValue = useMemo<TaskContextValue>(
    () => ({
      tasks,
      filteredTasks,
      filter,
      setFilter,
      counts,
      editingTask,
      setEditingTask,
      addTask,
      updateTask,
      toggleTask,
      requestDelete,
      undoDelete,
      clearCompleted,
      resetTasks,
      toast,
      clearToast,
    }),
    [
      tasks,
      filteredTasks,
      filter,
      setFilter,
      counts,
      editingTask,
      addTask,
      updateTask,
      toggleTask,
      requestDelete,
      undoDelete,
      clearCompleted,
      resetTasks,
      toast,
      clearToast,
    ]
  );

  return (
    <TaskContext.Provider value={contextValue}>{children}</TaskContext.Provider>
  );
};
