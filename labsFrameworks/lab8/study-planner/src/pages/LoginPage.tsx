import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema } from "../schemas/authSchema";
import type { LoginFormValues } from "../schemas/authSchema";
import { useAuth } from "../hooks/useAuth";
import { useTaskContext } from "../hooks/useTaskContext";
import "./LoginPage.scss";

export const LoginPage: React.FC = () => {
  const { isAuthenticated, login } = useAuth();
  const { showToast } = useTaskContext();
  const navigate = useNavigate();
  const location = useLocation();

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const redirectTo =
    (location.state as { from?: string } | null)?.from ?? "/profile";

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await login(values);
      showToast({ message: `Вітаємо, ${values.username}!`, type: "success" });
      void navigate(redirectTo, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Помилка входу";
      setServerError(message);
    }
  };

  return (
    <section className="login-page">
      <div className="login-page__card">
        <h2 className="login-page__heading">Вхід у систему</h2>
        <p className="login-page__hint">
          Тестові дані DummyJSON: <strong>emilys</strong> /{" "}
          <strong>emilyspass</strong>
        </p>

        {serverError && (
          <div className="login-page__server-error">{serverError}</div>
        )}

        <form
          className="login-page__form"
          onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        >
          <div className="login-page__group">
            <label className="login-page__label" htmlFor="login-username">
              Username *
            </label>
            <input
              id="login-username"
              type="text"
              className="login-page__input"
              placeholder="emilys"
              disabled={isSubmitting}
              {...register("username")}
            />
            {errors.username && (
              <span className="login-page__field-error">
                {errors.username.message}
              </span>
            )}
          </div>

          <div className="login-page__group">
            <label className="login-page__label" htmlFor="login-password">
              Password *
            </label>
            <input
              id="login-password"
              type="password"
              className="login-page__input"
              placeholder="••••••"
              disabled={isSubmitting}
              {...register("password")}
            />
            {errors.password && (
              <span className="login-page__field-error">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="login-page__submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Вхід..." : "Увійти"}
          </button>
        </form>
      </div>
    </section>
  );
};
