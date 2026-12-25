import jwt from "jsonwebtoken";
import { getAuthToken } from "../utils/authCookie.js";
import { jwtSecret } from "../config/env.js";

export const requireAuth = (req, res, next) => {
  const token = getAuthToken(req);
  if (!token || !jwtSecret)
    return res.status(401).json({ error: "Требуется авторизация." });

  try {
    req.userId = jwt.verify(token, jwtSecret).sub;
    next();
  } catch {
    res.status(401).json({ error: "Требуется авторизация." });
  }
};
