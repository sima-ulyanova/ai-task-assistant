import { request } from "./client.js";

export const tasksApi = {
  list: () => request("/tasks"),
  create: (title) =>
    request("/tasks", { method: "POST", body: JSON.stringify({ title }) }),
  update: (id, status) =>
    request(`/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
  remove: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
};
