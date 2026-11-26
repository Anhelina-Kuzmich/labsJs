import { createContext } from "react";
import type { Task, TaskDraft } from "../types/task";
import type { ToastMessage } from "../types/toast";

export interface TaskContextValue {
  tasks: Task[];
  totalItems: number;
  isLoading: boolean;
  error: string | null;
  retryFetch: () => void;

  page: number;
  limit: number;
  totalPages: number;
  setPage: (page: number) => void;

  counts: {
    all: number;
    active: number;
    completed: number;
  };

  isSubmitting: boolean;
  addTask: (data: TaskDraft) => Promise<void>;
  updateTask: (id: number, data: TaskDraft) => Promise<void>;
  toggleTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;

  toast: ToastMessage | null;
  showToast: (msg: Omit<ToastMessage, "id">) => void;
  clearToast: () => void;
}

export const TaskContext = createContext<TaskContextValue | null>(null);
