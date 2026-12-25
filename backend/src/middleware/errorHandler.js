export const notFound = (_req, res) =>
  res.status(404).json({ error: "Маршрут не найден." });

export const errorHandler = (error, _req, res, _next) => {
  console.error(error);
  if (res.headersSent) return;

  const status = error.name === "TimeoutError" ? 503 : 500;
  const message =
    status === 503
      ? "Сервис анализа не ответил вовремя."
      : "Внутренняя ошибка сервера.";
  res.status(status).json({ error: message });
};
