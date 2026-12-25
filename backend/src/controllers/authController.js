import bcrypt from "bcryptjs";
import { pool } from "../db/pool.js";
import { clearAuthCookie, setAuthCookie } from "../utils/authCookie.js";

const publicUser = (user) => ({ id: user.id, email: user.email });
const validEmail = (email) =>
  email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const register = async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");

    if (!validEmail(email) || password.length < 8)
      return res.status(400).json({
        error: "Укажите корректный email и пароль не короче 8 символов.",
      });

    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      "INSERT INTO users(email, password_hash) VALUES($1, $2) RETURNING id, email",
      [email, passwordHash],
    );
    setAuthCookie(res, rows[0]);
    res.status(201).json({ user: publicUser(rows[0]) });
  } catch (error) {
    if (error.code === "23505")
      return res.status(409).json({ error: "Этот email уже зарегистрирован." });
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const email = String(req.body.email || "")
      .trim()
      .toLowerCase();
    const { rows } = await pool.query(
      "SELECT id, email, password_hash FROM users WHERE email = $1",
      [email],
    );
    const user = rows[0];
    if (
      !user ||
      !(await bcrypt.compare(
        String(req.body.password || ""),
        user.password_hash,
      ))
    ) {
      return res.status(401).json({ error: "Неверный email или пароль." });
    }
    setAuthCookie(res, user);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
};

export const currentUser = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      "SELECT id, email FROM users WHERE id = $1",
      [req.userId],
    );
    if (!rows[0])
      return res.status(401).json({ error: "Требуется авторизация." });
    res.json({ user: publicUser(rows[0]) });
  } catch (error) {
    next(error);
  }
};

export const logout = (_req, res) => {
  clearAuthCookie(res);
  res.status(204).end();
};
