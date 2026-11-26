import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import { Toast } from "../components/Toast";
import "./AppLayout.scss";

export const AppLayout: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const { toast, clearToast, showToast } = useTaskContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast({ message: "Ви вийшли з облікового запису", type: "info" });
    void navigate("/tasks");
  };

  return (
    <div className="app-layout">
      <header className="app-layout__header">
        <div className="app-layout__header-inner">
          <div className="app-layout__brand">
            <h1 className="app-layout__title">Планер</h1>
            {isAuthenticated && user && (
              <span className="app-layout__user-badge">@{user.username}</span>
            )}
          </div>

          <nav className="app-layout__nav" aria-label="Головна навігація">
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                `app-layout__link ${isActive ? "app-layout__link--active" : ""}`
              }
            >
              Tasks
            </NavLink>

            <NavLink
              to="/profile"
              className={({ isActive }) =>
                `app-layout__link ${isActive ? "app-layout__link--active" : ""}`
              }
            >
              Profile
            </NavLink>

            {isAuthenticated ? (
              <button
                type="button"
                className="app-layout__auth-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `app-layout__link ${
                    isActive ? "app-layout__link--active" : ""
                  }`
                }
              >
                Login
              </NavLink>
            )}
          </nav>
        </div>
      </header>

      <main className="app-layout__main">
        <Outlet />
      </main>

      <Toast toast={toast} onClose={clearToast} />
    </div>
  );
};
