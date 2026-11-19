import { createContext } from "react";
import type { Task, TaskDraft, TaskFilter } from "../types/task";
import type { ToastMessage } from "../types/toast";

export interface TaskContextValue {
  tasks: Task[];
  filteredTasks: Task[];
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
  counts: {
    all: number;
    active: number;
    completed: number;
  };
  editingTask: Task | null;
  setEditingTask: (task: Task | null) => void;
  addTask: (data: TaskDraft) => void;
  updateTask: (id: number, data: TaskDraft) => void;
  toggleTask: (id: number) => void;
  requestDelete: (id: number) => void;
  undoDelete: (id: number) => void;
  clearCompleted: () => void;
  resetTasks: () => void;
  toast: ToastMessage | null;
  clearToast: () => void;
}

export const TaskContext = createContext<TaskContextValue | null>(null);
