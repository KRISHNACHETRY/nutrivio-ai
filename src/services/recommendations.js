import api from "./api";
export const getMealRecs = (mealType) => api.get("/api/recommendations/meals", { params: mealType ? { meal_type: mealType } : {} });
export const getWorkoutRecs = () => api.get("/api/recommendations/workouts");
