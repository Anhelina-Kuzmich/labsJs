import React, { useState } from "react";
import type { Task, TaskPriority, TaskDraft } from "../types/task";
import { useTaskContext } from "../hooks/useTaskContext";
import "./TaskForm.scss";

interface TaskFormFieldsProps {
  initialTask: Task | null;
  isSubmitting: boolean;
  onSave: (data: TaskDraft) => Promise<void>;
  onCancel?: () => void;
}

const TaskFormFields: React.FC<TaskFormFieldsProps> = ({
  initialTask,
  isSubmitting,
  onSave,
  onCancel,
}) => {
  const [title, setTitle] = useState(initialTask?.title ?? "");
  const [description, setDescription] = useState(
    initialTask?.description ?? ""
  );
  const [category, setCategory] = useState(initialTask?.category ?? "");
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? "medium"
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage("Назва завдання є обов’язковою!");
      return;
    }

    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        category: category.trim() || "Загальне",
        priority,
      });

      if (!initialTask) {
        setTitle("");
        setDescription("");
        setCategory("");
        setPriority("medium");
      }
      setErrorMessage("");
    } catch {}
  };

  return (
    <form className="task-form" onSubmit={(e) => void handleSubmit(e)}>
      <div className="task-form__header-row">
        <h2 className="task-form__heading">
          {initialTask ? "Редагувати завдання" : "Додати нове завдання"}
        </h2>
        {initialTask && onCancel && (
          <button
            type="button"
            className="task-form__cancel-btn"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Скасувати редагування
          </button>
        )}
      </div>

      {errorMessage && <div className="task-form__error">{errorMessage}</div>}

      <div className="task-form__group">
        <label className="task-form__label" htmlFor="task-title">
          Назва завдання *
        </label>
        <input
          id="task-title"
          className="task-form__input"
          type="text"
          placeholder="Наприклад, здати 10 лабу..."
          disabled={isSubmitting}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errorMessage) setErrorMessage("");
          }}
        />
      </div>

      <div className="task-form__group">
        <label className="task-form__label" htmlFor="task-desc">
          Опис
        </label>
        <textarea
          id="task-desc"
          className="task-form__textarea"
          placeholder="Короткий зміст або підзадачі..."
          rows={3}
          disabled={isSubmitting}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div className="task-form__row">
        <div className="task-form__group task-form__group--half">
          <label className="task-form__label" htmlFor="task-cat">
            Категорія
          </label>
          <input
            id="task-cat"
            className="task-form__input"
            type="text"
            placeholder="Лабораторні, побут тощо"
            disabled={isSubmitting}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </div>

        <div className="task-form__group task-form__group--half">
          <label className="task-form__label" htmlFor="task-priority">
            Пріоритет
          </label>
          <select
            id="task-priority"
            className="task-form__select"
            disabled={isSubmitting}
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>
        </div>
      </div>

      <div className="task-form__actions">
        <button
          className="task-form__submit-btn"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Збереження..."
            : initialTask
            ? "Зберегти зміни"
            : "Додати завдання"}
        </button>
      </div>
    </form>
  );
};

export const TaskForm: React.FC = () => {
  const { addTask, updateTask, editingTask, setEditingTask, isSubmitting } =
    useTaskContext();

  const handleSave = async (data: TaskDraft) => {
    if (editingTask) {
      await updateTask(editingTask.id, data);
    } else {
      await addTask(data);
    }
  };

  return (
    <TaskFormFields
      key={editingTask ? `edit-${editingTask.id}` : "create"}
      initialTask={editingTask}
      isSubmitting={isSubmitting}
      onSave={handleSave}
      onCancel={() => setEditingTask(null)}
    />
  );
};
