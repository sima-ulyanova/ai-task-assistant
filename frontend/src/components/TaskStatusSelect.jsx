import { useState } from "react";

const STATUS_LABELS = {
  new: "Новая",
  in_progress: "В работе",
  done: "Выполнена",
};

const TaskStatusSelect = ({ task, onStatusChange }) => {
  const [updating, setUpdating] = useState(false);
  const handleChange = async (event) => {
    setUpdating(true);
    try {
      await onStatusChange(task.id, event.target.value);
    } finally {
      setUpdating(false);
    }
  };
  return (
    <label
      className={`task-status task-status--${task.status.replace("_", "-")}`}
    >
      <span className="visually-hidden">Статус задачи «{task.title}»</span>
      <select value={task.status} disabled={updating} onChange={handleChange}>
        {Object.entries(STATUS_LABELS).map(([value, label]) => (
          <option value={value} key={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
};

export default TaskStatusSelect;
