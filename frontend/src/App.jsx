import { useCallback, useEffect, useState } from "react";
import AppHeader from "./components/AppHeader.jsx";
import AuthScreen from "./components/AuthScreen.jsx";
import TasksList from "./components/TasksList.jsx";
import CreateTaskModal from "./components/CreateTaskModal.jsx";
import DeleteConfirmModal from "./components/DeleteConfirmModal.jsx";
import { authApi } from "./api/auth.js";
import { tasksApi } from "./api/tasks.js";
import { ApiError } from "./api/client.js";

const App = () => {
  const [user, setUser] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleteBusy, setIsDeleteBusy] = useState(false);
  const [error, setError] = useState("");
  const [createError, setCreateError] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      setUser(null);
      setTasks([]);
      setError("");
      setCreateError("");
      setIsCreateModalOpen(false);
      setTaskToDelete(null);
    }
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await tasksApi.list();
      if (!Array.isArray(data))
        throw new Error("Сервер вернул некорректный список задач.");
      setTasks(data);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
      if (requestError instanceof ApiError && requestError.status === 401)
        await logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    let active = true;
    authApi
      .currentUser()
      .then((result) => {
        if (active) setUser(result.user);
      })
      .catch((requestError) => {
        if (
          active &&
          (!(requestError instanceof ApiError) || requestError.status !== 401)
        )
          setError(requestError.message);
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (user) loadTasks();
  }, [user, loadTasks]);

  useEffect(() => {
    const updateScrollPosition = () => setShowScrollTop(window.scrollY > 320);
    updateScrollPosition();
    window.addEventListener("scroll", updateScrollPosition, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollPosition);
  }, []);

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    setError("");
  };

  const createTask = async (title) => {
    setCreateError("");
    try {
      const created = await tasksApi.create(title);
      if (!created?.id) {
        throw new Error("Не удалось создать задачу.");
      }

      setTasks((current) => [created, ...current]);
      setError("");
      setIsCreateModalOpen(false);
      return true;
    } catch (requestError) {
      setCreateError(requestError.message);
      if (requestError instanceof ApiError && requestError.status === 401)
        await logout();
      return false;
    }
  };

  const changeStatus = async (id, status) => {
    try {
      const updated = await tasksApi.update(id, status);
      if (!updated?.id) {
        throw new Error("Не удалось обновить статус задачи.");
      }

      setTasks((current) =>
        current.map((task) => (task.id === id ? updated : task)),
      );
      setError("");
    } catch (requestError) {
      setError(requestError.message);
      if (requestError instanceof ApiError && requestError.status === 401)
        await logout();
    }
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    setIsDeleteBusy(true);
    try {
      const id = taskToDelete.id;
      await tasksApi.remove(id);
      setTasks((current) =>
        current.filter((task) => task.id !== id),
      );
      setError("");
      setTaskToDelete(null);
    } catch (requestError) {
      setError(requestError.message);
      if (requestError instanceof ApiError && requestError.status === 401)
        await logout();
    } finally {
      setIsDeleteBusy(false);
    }
  };

  if (sessionLoading)
    return <main className="tasks-list__loading">Проверяем авторизацию…</main>;

  if (!user)
    return (
      <AuthScreen onAuthenticated={handleAuthenticated} initialError={error} />
    );

  return (
    <div className="ai-task-manager">
      <AppHeader user={user} onLogout={logout} />
      <main>
        <section
          className="ai-task-manager__workspace"
          aria-labelledby="tasks-heading"
        >
          {error && (
            <div className="ai-task-manager__notice" role="alert">
              <span>{error}</span>
              {!tasks.length && (
                <button
                  className="ai-task-manager__notice-button"
                  type="button"
                  onClick={loadTasks}
                >
                  Повторить
                </button>
              )}
            </div>
          )}
          <TasksList
            tasks={tasks}
            loading={loading}
            onStatusChange={changeStatus}
            onDelete={setTaskToDelete}
            onCreateTask={() => {
              setCreateError("");
              setIsCreateModalOpen(true);
            }}
          />
        </section>
      </main>
      <footer className="ai-task-manager__footer">
        <span>2026</span>
      </footer>

      {showScrollTop && (
        <button
          className="ai-task-manager__scroll-top"
          type="button"
          aria-label="Наверх"
          title="Наверх"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="m6 14 6-6 6 6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      {isCreateModalOpen && (
        <CreateTaskModal
          disabled={loading}
          error={createError}
          onCreate={createTask}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      )}

      {taskToDelete && (
        <DeleteConfirmModal
          task={taskToDelete}
          busy={isDeleteBusy}
          onConfirm={confirmDeleteTask}
          onCancel={() => setTaskToDelete(null)}
        />
      )}
    </div>
  );
};

export default App;
