import { useEffect, useRef } from "react";

const DeleteConfirmModal = ({ task, busy, onConfirm, onCancel }) => {
  const modalRef = useRef(null);
  const cancelButtonRef = useRef(null);

  useEffect(() => {
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !busy) onCancel();
      if (event.key !== "Tab") return;

      const buttons = modalRef.current?.querySelectorAll("button:not(:disabled)");
      if (!buttons?.length) return;

      const firstButton = buttons[0];
      const lastButton = buttons[buttons.length - 1];

      if (event.shiftKey && document.activeElement === firstButton) {
        event.preventDefault();
        lastButton.focus();
      } else if (!event.shiftKey && document.activeElement === lastButton) {
        event.preventDefault();
        firstButton.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onCancel]);

  return (
    <div
      className="dialog-backdrop delete-confirm-modal"
      onMouseDown={(event) =>
        event.target === event.currentTarget && !busy && onCancel()
      }
    >
      <section
        ref={modalRef}
        className="delete-confirm-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <h2 id="delete-title">Удалить задачу?</h2>
        <p id="delete-description">
          Задача «{task.title}» будет удалена без возможности восстановления.
        </p>
        <div className="delete-confirm-modal__actions">
          <button
            ref={cancelButtonRef}
            className="button--secondary"
            type="button"
            disabled={busy}
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            className="button--danger"
            type="button"
            disabled={busy}
            onClick={onConfirm}
          >
            {busy ? "Удаляем…" : "Удалить"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default DeleteConfirmModal;
