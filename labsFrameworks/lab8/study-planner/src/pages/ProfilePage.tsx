import React from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import "./ProfilePage.scss";

export const ProfilePage: React.FC = () => {
  const { user, isAuthenticated, isAuthLoading, logout } = useAuth();
  const { showToast } = useTaskContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    showToast({ message: "Сесію завершено", type: "info" });
    void navigate("/login", { replace: true });
  };

  if (isAuthLoading) {
    return (
      <div className="profile-page__card">
        <p>Перевірка сесії...</p>
      </div>
    );
  }

  return (
    <section className="profile-page">
      <div className="profile-page__card">
        <h2 className="profile-page__heading">Профіль користувача</h2>

        <div className="profile-page__row">
          <span className="profile-page__label">Статус сесії:</span>
          <span className="profile-page__value">
            {isAuthenticated ? "Авторизовано" : "Гість"}
          </span>
        </div>

        {user && (
          <>
            <div className="profile-page__row">
              <span className="profile-page__label">Username:</span>
              <span className="profile-page__value">{user.username}</span>
            </div>

            <div className="profile-page__row">
              <span className="profile-page__label">Email:</span>
              <span className="profile-page__value">{user.email}</span>
            </div>

            <div className="profile-page__row">
              <span className="profile-page__label">Ім’я:</span>
              <span className="profile-page__value">
                {user.firstName} {user.lastName}
              </span>
            </div>
          </>
        )}

        <div className="profile-page__actions">
          <button
            type="button"
            className="profile-page__logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </div>
    </section>
  );
};
