import { useState } from 'react';
import type { Task, TaskFilter, TaskPriority } from './types/task';
import { initialTasks } from './data/initialTasks';
import { Header } from './components/Header';
import { TaskForm } from './components/TaskForm';
import { TaskStats } from './components/TaskStats';
import { TaskFilters } from './components/TaskFilters';
import { TaskList } from './components/TaskList';
import './App.scss';

export function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [currentFilter, setCurrentFilter] = useState<TaskFilter>('all');

  const handleAddTask = (newTaskData: {
    title: string;
    description: string;
    category: string;
    priority: TaskPriority;
  }) => {
    const newTask: Task = {
      id: Date.now(),
      ...newTaskData,
      completed: false,
    };

    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  const handleToggleStatus = (id: number) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const handleDeleteTask = (id: number) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.completed).length;
  const activeCount = totalCount - completedCount;

  const filteredTasks = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  return (
    <div className="study-planner">
      <div className="study-planner__container">
        <Header
          title="Study Planner"
          subtitle="Керування навчальними завданнями та дедлайнами"
        />

        <TaskForm onAddTask={handleAddTask} />

        <div className="study-planner__toolbar">
          <TaskFilters
            currentFilter={currentFilter}
            onFilterChange={setCurrentFilter}
            counts={{
              all: totalCount,
              active: activeCount,
              completed: completedCount,
            }}
          />

          <TaskStats
            totalCount={totalCount}
            completedCount={completedCount}
            activeCount={activeCount}
          />
        </div>

        <TaskList
          tasks={filteredTasks}
          hasAnyTasks={totalCount > 0}
          onToggleStatus={handleToggleStatus}
          onDeleteTask={handleDeleteTask}
        />
      </div>
    </div>
  );
}

export default App;
