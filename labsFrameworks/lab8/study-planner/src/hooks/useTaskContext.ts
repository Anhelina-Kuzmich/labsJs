import { useContext } from "react";
import { TaskContext } from "../context/task-context";
import type { TaskContextValue } from "../context/task-context";

export function useTaskContext(): TaskContextValue {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error(
      "useTaskContext повинен використовуватись виключно всередині TaskProvider"
    );
  }
  return context;
}
