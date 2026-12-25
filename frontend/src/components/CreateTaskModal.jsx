import { useEffect, useRef, useState } from "react";

const CreateTaskModal = ({ disabled, error, onCreate, onCancel }) => {
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const modalRef = useRef(null);
  const inputRef = useRef(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading || !title.trim()) return;
    setLoading(true);
    try {
      await onCreate(title.trim());
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    inputRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") onCancel();
      if (event.key !== "Tab") return;
      const items = modalRef.current?.querySelectorAll(
        "button:not(:disabled), input:not(:disabled)",
      );
      if (!items?.length) return;
      if (event.shiftKey && document.activeElement === items[0]) {
        event.preventDefault();
        items[items.length - 1].focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === items[items.length - 1]
      ) {
        event.preventDefault();
        items[0].focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCancel]);
  return (
    <div
      className="dialog-backdrop"
      onMouseDown={(event) =>
        event.target === event.currentTarget && onCancel()
      }
    >
      <section
        ref={modalRef}
        className="create-task-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Создание новой задачи"
      >
        <button
          className="create-task-modal__close"
          type="button"
          aria-label="Закрыть"
          onClick={onCancel}
        >
          ×
        </button>
        <h2 className="task-create__header">Создание новой задачи</h2>
        {error && (
          <div className="create-task-modal__error" role="alert">
            {error}
          </div>
        )}
        <form className="task-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span className="form-field__heading">
              Название задачи <small>{title.length} / 500</small>
            </span>
            <input
              ref={inputRef}
              value={title}
              placeholder="Например, подготовить презентацию для клиента до пятницы"
              maxLength={500}
              required
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <p className="task-ai-hint">
            Приоритет и категория будут определены автоматически
          </p>
          <button
            className="button button--primary"
            type="submit"
            disabled={disabled || loading || !title.trim()}
          >
            <span aria-hidden="true">＋</span>
            {loading ? "Анализируем…" : "Добавить задачу"}
          </button>
        </form>
      </section>
    </div>
  );
};

export default CreateTaskModal;
