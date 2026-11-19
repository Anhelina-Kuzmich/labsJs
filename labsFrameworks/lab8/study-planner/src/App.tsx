import { Header } from "./components/Header";
import { TaskForm } from "./components/TaskForm";
import { TaskDetails } from "./components/TaskDetails";
import { TaskStats } from "./components/TaskStats";
import { TaskFilters } from "./components/TaskFilters";
import { TaskList } from "./components/TaskList";
import { Pagination } from "./components/Pagination";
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

        <TaskDetails />

        <div className="study-planner__toolbar">
          <TaskFilters />
          <TaskStats />
        </div>

        <TaskList />

        <Pagination />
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
