import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { Task } from "../types/task";
import { taskSchema } from "../schemas/taskSchema";
import type { TaskFormData } from "../schemas/taskSchema";
import "./TaskFormDialog.scss";

export interface TaskFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  task?: Task;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
}

interface DialogBodyProps {
  mode: "create" | "edit";
  task?: Task;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (data: TaskFormData) => Promise<void>;
}

const DialogBody: React.FC<DialogBodyProps> = ({
  mode,
  task,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      category: task?.category ?? "Загальне",
      priority: task?.priority ?? "medium",
    },
  });

  useEffect(() => {
    setFocus("title");
  }, [setFocus]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, onClose]);

  const submitHandler = async (data: TaskFormData) => {
    try {
      await onSubmit(data);
      onClose();
    } catch {}
  };

  return (
    <div
      className="task-dialog__backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div className="task-dialog__panel">
        <div className="task-dialog__header">
          <h2 id="task-dialog-title" className="task-dialog__heading">
            {mode === "create" ? "Нове завдання" : "Редагувати завдання"}
          </h2>
          <button
            type="button"
            className="task-dialog__close-btn"
            disabled={isSubmitting}
            onClick={onClose}
            aria-label="Закрити вікно"
          >
            ✕
          </button>
        </div>

        <form
          className="task-dialog__form"
          onSubmit={(e) => void handleSubmit(submitHandler)(e)}
        >
          <div className="task-dialog__group">
            <label className="task-dialog__label" htmlFor="dialog-task-title">
              Назва завдання *
            </label>
            <input
              id="dialog-task-title"
              className="task-dialog__input"
              type="text"
              placeholder="Наприклад, підготувати звіт..."
              disabled={isSubmitting}
              {...register("title")}
            />
            {errors.title && (
              <span className="task-dialog__error">{errors.title.message}</span>
            )}
          </div>

          <div className="task-dialog__group">
            <label className="task-dialog__label" htmlFor="dialog-task-desc">
              Опис
            </label>
            <textarea
              id="dialog-task-desc"
              className="task-dialog__textarea"
              rows={3}
              placeholder="Деталі виконання..."
              disabled={isSubmitting}
              {...register("description")}
            />
            {errors.description && (
              <span className="task-dialog__error">
                {errors.description.message}
              </span>
            )}
          </div>

          <div className="task-dialog__row">
            <div className="task-dialog__group task-dialog__group--half">
              <label className="task-dialog__label" htmlFor="dialog-task-cat">
                Категорія *
              </label>
              <input
                id="dialog-task-cat"
                className="task-dialog__input"
                type="text"
                placeholder="Лабораторні, побут..."
                disabled={isSubmitting}
                {...register("category")}
              />
              {errors.category && (
                <span className="task-dialog__error">
                  {errors.category.message}
                </span>
              )}
            </div>

            <div className="task-dialog__group task-dialog__group--half">
              <label
                className="task-dialog__label"
                htmlFor="dialog-task-priority"
              >
                Пріоритет
              </label>
              <select
                id="dialog-task-priority"
                className="task-dialog__select"
                disabled={isSubmitting}
                {...register("priority")}
              >
                <option value="low">Низький</option>
                <option value="medium">Середній</option>
                <option value="high">Високий</option>
              </select>
            </div>
          </div>

          <div className="task-dialog__actions">
            <button
              type="button"
              className="task-dialog__btn task-dialog__btn--cancel"
              disabled={isSubmitting}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="task-dialog__btn task-dialog__btn--submit"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Збереження..."
                : mode === "create"
                ? "Створити"
                : "Зберегти зміни"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const TaskFormDialog: React.FC<TaskFormDialogProps> = ({
  open,
  mode,
  task,
  isSubmitting = false,
  onClose,
  onSubmit,
}) => {
  if (!open) return null;

  return (
    <DialogBody
      key={`${mode}-${task?.id ?? "new"}`}
      mode={mode}
      task={task}
      isSubmitting={isSubmitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
};
