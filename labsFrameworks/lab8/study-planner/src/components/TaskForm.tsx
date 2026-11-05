import React, { useState } from 'react';
import type { TaskPriority } from '../types/task';
import './TaskForm.scss';

interface TaskFormProps {
  onAddTask: (taskData: {
    title: string;
    description: string;
    category: string;
    priority: TaskPriority;
  }) => void;
}

export const TaskForm: React.FC<TaskFormProps> = ({ onAddTask }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setErrorMessage('Назва завдання є обов’язковою!');
      return;
    }

    onAddTask({
      title: trimmedTitle,
      description: description.trim(),
      category: category.trim() || 'Загальне',
      priority,
    });

    setTitle('');
    setDescription('');
    setCategory('');
    setPriority('medium');
    setErrorMessage('');
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2 className="task-form__heading">Додати нове завдання</h2>

      {errorMessage && <div className="task-form__error">{errorMessage}</div>}

      <div className="task-form__group">
        <label className="task-form__label" htmlFor="task-title">
          Назва завдання *
        </label>
        <input
          id="task-title"
          className="task-form__input"
          type="text"
          placeholder="Наприклад, Опрацювати лекцію 10"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (errorMessage) setErrorMessage('');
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
            placeholder="React, Лабораторні тощо"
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
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
          >
            <option value="low">Низький</option>
            <option value="medium">Середній</option>
            <option value="high">Високий</option>
          </select>
        </div>
      </div>

      <button className="task-form__submit-btn" type="submit">
        Додати завдання
      </button>
    </form>
  );
};
