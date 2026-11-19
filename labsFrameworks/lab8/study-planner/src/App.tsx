import { Header } from "./components/Header";
import { TaskForm } from "./components/TaskForm";
import { TaskStats } from "./components/TaskStats";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { Toast } from "./components/Toast";
import { TaskProvider } from "./context/TaskContext";
import { useTaskContext } from "./hooks/useTaskContext";
import "./App.scss";

function PlannerContent() {
  const { toast, clearToast } = useTaskContext();

  return (
    <div className="study-planner">
      <div className="study-planner__container">
        <Header title="Планер" />

        <TaskForm />

        <div className="study-planner__toolbar">
          <TaskFilters />
          <TaskStats />
        </div>

        <TaskList />
      </div>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
}

export function App() {
  return (
    <TaskProvider>
      <PlannerContent />
    </TaskProvider>
  );
}

export default App;
