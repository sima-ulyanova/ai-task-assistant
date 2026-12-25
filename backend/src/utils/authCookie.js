import jwt from "jsonwebtoken";
import { jwtSecret } from "../config/env.js";

const COOKIE_NAME = "task_token";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
});

const readCookie = (header, name) => {
  for (const item of (header || "").split(";")) {
    const separator = item.indexOf("=");
    if (separator < 0) continue;
    if (item.slice(0, separator).trim() === name) {
      return item.slice(separator + 1).trim();
    }
  }
  return null;
};

export const getAuthToken = (req) =>
  readCookie(req.headers.cookie, COOKIE_NAME);

export const setAuthCookie = (res, user) => {
  const token = jwt.sign({ sub: user.id }, jwtSecret, {
    expiresIn: "7d",
  });
  res.cookie(COOKIE_NAME, token, {
    ...cookieOptions(),
    maxAge: COOKIE_MAX_AGE,
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions());
};
