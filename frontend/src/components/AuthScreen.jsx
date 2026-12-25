import { useState } from "react";
import AppHeader from "./AppHeader.jsx";
import { authApi } from "../api/auth.js";

const AuthScreen = ({ onAuthenticated, initialError = "" }) => {
  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setLoading(true);
    setError("");
    try {
      const result = await authApi[mode]({
        email: form.get("email"),
        password: form.get("password"),
      });
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <AppHeader showActions={false} />
      <section className="auth-card">
        <h1>{mode === "login" ? "С возвращением!" : "Создайте аккаунт"}</h1>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
            />
          </label>
          <label>
            Пароль
            <input
              name="password"
              type="password"
              placeholder="Минимум 8 символов"
              minLength="8"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
            />
          </label>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button
            className="button button--primary auth-submit"
            disabled={loading}
          >
            {loading
              ? "Подождите…"
              : mode === "login"
                ? "Войти в аккаунт"
                : "Создать аккаунт"}
            <span aria-hidden="true">→</span>
          </button>
        </form>
        <p className="switch">
          {mode === "login" ? "Впервые здесь?" : "Уже есть аккаунт?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "login" ? "register" : "login");
              setError("");
            }}
          >
            {mode === "login" ? "Зарегистрироваться" : "Войти"}
          </button>
        </p>
      </section>
    </main>
  );
};

export default AuthScreen;
