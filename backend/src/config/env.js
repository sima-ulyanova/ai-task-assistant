import "dotenv/config";

export const port = Number(process.env.PORT) || 3001;
export const jwtSecret = process.env.JWT_SECRET;
export const analyzerUrl = process.env.ANALYZER_URL || "http://127.0.0.1:8000";
