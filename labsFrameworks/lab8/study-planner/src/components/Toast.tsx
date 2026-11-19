import React, { useEffect, useState } from "react";
import type { ToastMessage } from "../types/toast";
import "./Toast.scss";

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

const ToastItem: React.FC<{ toast: ToastMessage; onClose: () => void }> = ({
  toast,
  onClose,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const duration = toast.duration ?? 5000;
    return Math.round(duration / 1000);
  });

  useEffect(() => {
    if (!toast.showProgress) return;

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [toast.showProgress]);

  return (
    <div className={`toast toast--${toast.type}`} role="alert">
      <div className="toast__content">
        <span className="toast__text">{toast.message}</span>
        {toast.showProgress && (
          <span className="toast__countdown">[{secondsLeft}с]</span>
        )}
      </div>

      <div className="toast__actions">
        {toast.action && (
          <button
            type="button"
            className="toast__action-btn"
            onClick={toast.action.onClick}
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          className="toast__close-btn"
          onClick={onClose}
          aria-label="Закрити сповіщення"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  if (!toast) return null;
  return <ToastItem key={toast.id} toast={toast} onClose={onClose} />;
};
