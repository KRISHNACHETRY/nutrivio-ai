import api from "./api";
export const getWorkouts = () => api.get("/api/workouts/");
export const logWorkout = (data) => api.post("/api/workouts/", data);
export const getWeeklySummary = () => api.get("/api/workouts/summary/week");
