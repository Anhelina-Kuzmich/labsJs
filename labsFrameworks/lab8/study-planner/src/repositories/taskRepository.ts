import { httpClient } from "../api/httpClient";
import type {
  ApiTodo,
  PaginatedTasks,
  Task,
  TaskDraft,
  TodosApiResponse,
} from "../types/task";

interface ClientOwnedTaskMetadata extends Partial<TaskDraft> {
  createdBy?: string;
  createdAt?: string;
}

function toTask(dto: ApiTodo, clientMetadata?: ClientOwnedTaskMetadata): Task {
  return {
    id: dto.id,
    title: dto.todo,
    description: clientMetadata?.description ?? "",
    completed: dto.completed,
    priority: clientMetadata?.priority ?? "medium",
    category: clientMetadata?.category ?? "Загальне",
    userId: dto.userId,
    createdBy: clientMetadata?.createdBy ?? `user_${dto.userId}`,
    createdAt: clientMetadata?.createdAt ?? "2026-11-26",
  };
}

export const taskRepository = {
  async getAll(
    limit: number,
    skip: number,
    signal?: AbortSignal
  ): Promise<PaginatedTasks> {
    const response = await httpClient.get<TodosApiResponse>(
      `/todos?limit=${limit}&skip=${skip}`,
      { signal }
    );

    return {
      items: response.todos.map((todo) => toTask(todo)),
      total: response.total,
      skip: response.skip,
      limit: response.limit,
    };
  },

  async getById(id: number, signal?: AbortSignal): Promise<Task> {
    const dto = await httpClient.get<ApiTodo>(`/todos/${id}`, { signal });
    return toTask(dto);
  },

  async create(
    draft: TaskDraft,
    authorUsername: string,
    signal?: AbortSignal
  ): Promise<Task> {
    const dto = await httpClient.post<ApiTodo>(
      "/todos/add",
      {
        todo: draft.title,
        completed: false,
        userId: 1,
      },
      { signal, requiresAuth: true }
    );

    const uniqueId = dto.id === 255 ? Date.now() : dto.id;
    const today = new Date().toISOString().split("T")[0];

    return toTask(
      { ...dto, id: uniqueId },
      {
        ...draft,
        createdBy: authorUsername,
        createdAt: today,
      }
    );
  },

  async update(
    id: number,
    changes: Partial<Pick<Task, "title" | "completed">>,
    signal?: AbortSignal
  ): Promise<ApiTodo> {
    const payload: Record<string, unknown> = {};
    if (changes.title !== undefined) payload.todo = changes.title;
    if (changes.completed !== undefined) payload.completed = changes.completed;

    return httpClient.patch<ApiTodo>(`/todos/${id}`, payload, {
      signal,
      requiresAuth: true,
    });
  },

  async delete(id: number, signal?: AbortSignal): Promise<void> {
    await httpClient.delete(`/todos/${id}`, { signal, requiresAuth: true });
  },
};
