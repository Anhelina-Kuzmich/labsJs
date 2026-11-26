import React from "react";
import { Link } from "react-router";
import "./NotFoundPage.scss";

export const NotFoundPage: React.FC = () => {
  return (
    <section className="not-found-page">
      <div className="not-found-page__card">
        <h2 className="not-found-page__code">404</h2>
        <p className="not-found-page__text">Сторінку не знайдено.</p>
        <Link to="/tasks" className="not-found-page__link">
          Повернутися до завдань
        </Link>
      </div>
    </section>
  );
};
