import cors from "cors";
import express from "express";
import authRouter from "./routes/auth.js";
import tasksRouter from "./routes/tasks.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "20kb" }));
app.use("/auth", authRouter);
app.use("/tasks", tasksRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
