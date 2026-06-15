import api from "./api";
export const sendMessage = (message) => api.post("/api/chatbot/message", { message });
export const getChatHistory = () => api.get("/api/chatbot/history");
