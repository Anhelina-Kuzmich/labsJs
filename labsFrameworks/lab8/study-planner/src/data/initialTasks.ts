import type { Task } from '../types/task';

export const initialTasks: Task[] = [
  {
    id: 1,
    title: 'React Components',
    description: 'Опрацювати базові принципи компонентів React та декомпозиції UI',
    completed: false,
    priority: 'high',
    category: 'React',
  },
  {
    id: 2,
    title: 'TypeScript Exercises',
    description: 'Виконати практичні вправи на типізацію інтерфейсів та обробників подій',
    completed: true,
    priority: 'medium',
    category: 'TypeScript',
  },
  {
    id: 3,
    title: 'JSX and Props Flow',
    description: 'Закріпити підняття стану та передачу callback-функцій',
    completed: false,
    priority: 'low',
    category: 'React',
  },
];
