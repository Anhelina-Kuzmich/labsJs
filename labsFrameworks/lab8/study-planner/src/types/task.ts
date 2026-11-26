export type TaskPriority = "low" | "medium" | "high";
export type TaskFilter = "all" | "active" | "completed";

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority: TaskPriority;
  category: string;
  userId?: number;
  createdBy: string;
  createdAt: string;
}

export interface TaskDraft {
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
}

export interface ApiTodo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;
}

export interface TodosApiResponse {
  todos: ApiTodo[];
  total: number;
  skip: number;
  limit: number;
}

export interface PaginatedTasks {
  items: Task[];
  total: number;
  skip: number;
  limit: number;
}
