import type { Task } from '../types/task';

export const initialTasks: Task[] = [
  {
    id: 1,
    title: 'Зробити 7 лабу з джави',
    description: 'розібратись нарешті з цими джобами',
    completed: false,
    priority: 'medium',
    category: 'Java',
  },
  {
    id: 2,
    title: 'Заставити партнера по вимогам зробити свою частину лаби',
    description: '',
    completed: false,
    priority: 'medium',
    category: 'Вимоги',
  },
  {
    id: 3,
    title: 'Здати лабу 8 з веб',
    description: 'просто показати код і щоб відчепилися',
    completed: false,
    priority: 'high',
    category: 'Веб',
  },
];
