import type { Task, TaskDraft } from "../types/task";
import { initialTasks } from "../data/initialTasks";

export type TaskAction =
  | { type: "add"; payload: TaskDraft }
  | { type: "update"; payload: { id: number; data: TaskDraft } }
  | { type: "toggle"; payload: { id: number } }
  | { type: "requestDelete"; payload: { id: number } }
  | { type: "confirmDelete"; payload: { id: number } }
  | { type: "undoDelete"; payload: { id: number } }
  | { type: "requestClearCompleted" }
  | { type: "confirmClearCompleted" }
  | { type: "undoClearCompleted" }
  | { type: "reset"; payload?: Task[] }
  | { type: "syncFromStorage"; payload: Task[] };

export function taskReducer(state: Task[], action: TaskAction): Task[] {
  switch (action.type) {
    case "add": {
      const newTask: Task = {
        id: Date.now(),
        ...action.payload,
        completed: false,
        isPendingDelete: false,
      };
      return [newTask, ...state];
    }

    case "update": {
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, ...action.payload.data }
          : task
      );
    }

    case "toggle": {
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, completed: !task.completed }
          : task
      );
    }

    case "requestDelete": {
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, isPendingDelete: true }
          : task
      );
    }

    case "confirmDelete": {
      return state.filter((task) => task.id !== action.payload.id);
    }

    case "undoDelete": {
      return state.map((task) =>
        task.id === action.payload.id
          ? { ...task, isPendingDelete: false }
          : task
      );
    }

    case "requestClearCompleted": {
      return state.map((task) =>
        task.completed ? { ...task, isPendingDelete: true } : task
      );
    }

    case "confirmClearCompleted": {
      return state.filter((task) => !task.completed);
    }

    case "undoClearCompleted": {
      return state.map((task) =>
        task.isPendingDelete ? { ...task, isPendingDelete: false } : task
      );
    }

    case "reset": {
      return action.payload ?? initialTasks;
    }

    case "syncFromStorage": {
      return action.payload;
    }

    default:
      return state;
  }
}
