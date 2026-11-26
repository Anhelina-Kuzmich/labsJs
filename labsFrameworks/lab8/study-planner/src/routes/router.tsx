import { createBrowserRouter, redirect } from "react-router";
import { getStoredToken } from "../api/httpClient";
import { AppLayout } from "../layouts/AppLayout";
import { TasksPage } from "../pages/TasksPage";
import { TaskDetailsPage } from "../pages/TaskDetailsPage";
import { LoginPage } from "../pages/LoginPage";
import { ProfilePage } from "../pages/ProfilePage";
import { NotFoundPage } from "../pages/NotFoundPage";

function protectedProfileLoader() {
  const token = getStoredToken();
  if (!token) {
    throw redirect("/login");
  }
  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    children: [
      {
        index: true,
        loader: () => redirect("/tasks"),
      },
      {
        path: "tasks",
        element: <TasksPage />,
      },
      {
        path: "tasks/:taskId",
        element: <TaskDetailsPage />,
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "profile",
        loader: protectedProfileLoader,
        element: <ProfilePage />,
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
