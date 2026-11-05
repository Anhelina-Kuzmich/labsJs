import type { Task } from '../types/task';

export const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Зробити 7 лабу з джави',
    description: 'Дописати Quartz jobs та перевірити роботу за розкладом',
    completed: false,
    priority: 'medium',
    category: 'Java',
  },
  {
    id: 2,
    title: 'Заставити партнера по інженерії вимог зробити свою частину',
    description: 'Перевірити Use Cases та матрицю трасування в Jira',
    completed: false,
    priority: 'medium',
    category: 'Вимоги',
  },
  {
    id: 3,
    title: 'Здати лабу 8 з веб',
    description: 'Підготувати захист: props, useState та списки в React 19',
    completed: false,
    priority: 'high',
    category: 'Веб',
  },
];
