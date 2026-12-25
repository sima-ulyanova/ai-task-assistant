import app from "./app.js";
import { pool } from "./db/pool.js";
import { jwtSecret, port } from "./config/env.js";

if (!jwtSecret) throw new Error("JWT_SECRET не задан в backend/.env файле.");

const server = app.listen(port, () =>
  console.log(`API запущено: http://localhost:${port}`),
);

const shutdown = () => {
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
