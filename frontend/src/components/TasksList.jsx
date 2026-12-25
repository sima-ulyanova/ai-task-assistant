import TaskStatusSelect from "./TaskStatusSelect.jsx";

const DATE_FORMATTER = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const CATEGORY_LABELS = {
  business: "Бизнес",
  personal: "Личное",
  study: "Учёба",
  health: "Здоровье",
  other: "Другое",
};
const PRIORITY_LABELS = { high: "Высокий", medium: "Средний", low: "Низкий" };

const TaskListHeader = ({ tasks, completedCount, onCreateTask }) => (
  <div className="tasks-list__header">
    <h1 id="tasks-heading">Мои задачи</h1>
    <div className="tasks-list__header-actions">
      <button
        className="button button--primary"
        type="button"
        onClick={onCreateTask}
      >
        <span aria-hidden="true">＋</span> Создать задачу
      </button>
      <div
        className="tasks-list__progress"
        aria-label={`${completedCount} из ${tasks.length} задач выполнено`}
      >
        <span className="tasks-list__progress-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="m5 12.5 4.5 4.5L19 7.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <span className="tasks-list__progress-text">
          <strong>
            {completedCount} из {tasks.length}
          </strong>
          <span>задач выполнено</span>
        </span>
      </div>
    </div>
  </div>
);

const TasksList = ({
  tasks,
  loading,
  onStatusChange,
  onDelete,
  onCreateTask,
}) => {
  const completedCount = tasks.filter((task) => task.status === "done").length;

  if (loading) {
    return (
      <>
        <TaskListHeader
          tasks={tasks}
          completedCount={completedCount}
          onCreateTask={onCreateTask}
        />
        <div className="tasks-list__loading">Загружаем задачи…</div>
      </>
    );
  }

  if (!tasks.length) {
    return (
      <>
        <TaskListHeader
          tasks={tasks}
          completedCount={completedCount}
          onCreateTask={onCreateTask}
        />
        <div className="tasks-list__empty">
          <strong>Пока нет задач</strong>
          <p>
            Добавьте первую задачу, приоритет и категория определится
            автоматически.
          </p>
        </div>
      </>
    );
  }

  return (
    <>
      <TaskListHeader
        tasks={tasks}
        completedCount={completedCount}
        onCreateTask={onCreateTask}
      />

      {
        <div className="tasks-list">
          <table className="tasks-list__table">
            <thead>
              <tr>
                <th>Задача</th>
                <th>Приоритет</th>
                <th>Категория</th>
                <th>Создана</th>
                <th>Статус</th>
                <th>
                  <span className="visually-hidden">Действие</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => (
                <tr key={task.id} className="tasks-list__item">
                  <td className="tasks-list__item-title">
                    <strong>{task.title}</strong>
                  </td>
                  <td className="tasks-list__item-priority">
                    <span
                      className={`task-priority task-priority--${task.priority}`}
                    >
                      {PRIORITY_LABELS[task.priority] || task.priority}
                    </span>
                  </td>
                  <td className="tasks-list__item-category">
                    {CATEGORY_LABELS[task.category] || task.category}
                  </td>
                  <td className="tasks-list__item-date">
                    {DATE_FORMATTER.format(new Date(task.created_at))}
                  </td>
                  <td className="tasks-list__item-status">
                    <TaskStatusSelect
                      task={task}
                      onStatusChange={onStatusChange}
                    />
                  </td>
                  <td className="tasks-list__item-actions">
                    <button
                      className="button-icon button-icon--delete"
                      type="button"
                      aria-label={`Удалить задачу «${task.title}»`}
                      title="Удалить задачу"
                      onClick={() => onDelete(task)}
                    >
                      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none">
                        <path
                          transform="translate(2 2)"
                          d="M4.5 6h11M8 6V4.5h4V6m2 0-.6 9H6.6L6 6m2.5 2.5v4m3-4v4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    </>
  );
};

export default TasksList;
