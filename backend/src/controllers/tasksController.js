import { analyzerUrl } from "../config/env.js";
import { pool } from "../db/pool.js";

const taskFields = "id, title, status, priority, category, created_at";
const validStatuses = new Set(["new", "in_progress", "done"]);

export const listTasks = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${taskFields} FROM tasks WHERE user_id = $1 ORDER BY created_at DESC, id DESC`,
      [req.userId],
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
};

export const createTask = async (req, res, next) => {
  const title = String(req.body.title || "").trim();
  if (!title || title.length > 500)
    return res.status(400).json({
      error: "Название задачи должно содержать от 1 до 500 символов.",
    });
  try {
    const response = await fetch(`${analyzerUrl}/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: title }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) throw new Error("Сервис анализа недоступен.");

    const analysis = await response.json();
    if (!analysis.priority || !analysis.category)
      throw new Error("Сервис анализа вернул некорректный результат.");

    const { rows } = await pool.query(
      `INSERT INTO tasks(user_id, title, priority, category) VALUES($1, $2, $3, $4) RETURNING ${taskFields}`,
      [req.userId, title, analysis.priority, analysis.category],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const updateTask = async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    return res.status(400).json({ error: "Некорректный id задачи." });

  const fields = [];
  const values = [id, req.userId];

  if (req.body.title !== undefined) {
    const title = String(req.body.title).trim();

    if (!title || title.length > 500)
      return res.status(400).json({ error: "Некорректное название задачи." });

    values.push(title);
    fields.push(`title = $${values.length}`);
  }

  if (req.body.status !== undefined) {
    if (!validStatuses.has(req.body.status))
      return res.status(400).json({ error: "Некорректный статус задачи." });

    values.push(req.body.status);
    fields.push(`status = $${values.length}`);
  }

  if (!fields.length) return res.status(400).json({ error: "Нет изменений." });

  try {
    const { rows } = await pool.query(
      `UPDATE tasks SET ${fields.join(", ")} WHERE id = $1 AND user_id = $2 RETURNING ${taskFields}`,
      values,
    );
    if (!rows[0]) return res.status(404).json({ error: "Задача не найдена." });

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

export const deleteTask = async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    return res.status(400).json({ error: "Некорректный id задачи." });

  try {
    const result = await pool.query(
      "DELETE FROM tasks WHERE id = $1 AND user_id = $2",
      [id, req.userId],
    );

    if (!result.rowCount)
      return res.status(404).json({ error: "Задача не найдена." });

    res.status(204).end();
  } catch (error) {
    next(error);
  }
};
