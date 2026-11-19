import React from "react";
import { useTaskContext } from "../hooks/useTaskContext";
import "./Pagination.scss";

export const Pagination: React.FC = () => {
  const { page, totalPages, totalItems, setPage, isLoading } = useTaskContext();

  if (totalItems === 0) return null;

  return (
    <nav className="pagination" aria-label="Навігація по сторінках">
      <button
        type="button"
        className="pagination__btn"
        disabled={page <= 1 || isLoading}
        onClick={() => setPage(page - 1)}
      >
        ← Попередня
      </button>

      <span className="pagination__info">
        Сторінка <strong>{page}</strong> з <strong>{totalPages}</strong>{" "}
        (усього: {totalItems})
      </span>

      <button
        type="button"
        className="pagination__btn"
        disabled={page >= totalPages || isLoading}
        onClick={() => setPage(page + 1)}
      >
        Наступна →
      </button>
    </nav>
  );
};
