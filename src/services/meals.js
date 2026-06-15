import api from "./api";
export const getMeals = (date) => api.get("/api/meals/", { params: date ? { date_filter: date } : {} });
export const logMeal = (data) => api.post("/api/meals/", data);
export const deleteMeal = (id) => api.delete(`/api/meals/${id}`);
export const getTodaySummary = () => api.get("/api/meals/summary/today");
