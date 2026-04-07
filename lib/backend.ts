export const BACKEND_API_URL =
  process.env.BACKEND_API_URL ||
  process.env.BACKEND_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3001"
    : "https://ai-therapist-agent-backend.onrender.com");
