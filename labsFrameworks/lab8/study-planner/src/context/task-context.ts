import { createContext } from "react";
import type { Task, TaskDraft, TaskFilter } from "../types/task";
import type { ToastMessage } from "../types/toast";

export interface TaskContextValue {
  tasks: Task[];
  filteredTasks: Task[];
  totalItems: number;
  isLoading: boolean;
  error: string | null;
  retryFetch: () => void;

  page: number;
  limit: number;
  totalPages: number;
  setPage: (page: number) => void;
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };

  selectedTaskId: number | null;
  setSelectedTaskId: (id: number | null) => void;
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;

  isSubmitting: boolean;
  addTask: (data: TaskDraft) => Promise<void>;
  updateTask: (id: number, data: TaskDraft) => Promise<void>;
  toggleTask: (id: number) => Promise<void>;
  deleteTask: (id: number) => Promise<void>;

  toast: ToastMessage | null;
  clearToast: () => void;
}

export const TaskContext = createContext<TaskContextValue | null>(null);
