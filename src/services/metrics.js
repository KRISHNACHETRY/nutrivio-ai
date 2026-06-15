import api from "./api";

export const getMetrics = () => api.get("/api/metrics/");

export const logMetric = (data) => api.post("/api/metrics/", data);

export const getTodayMetricsSummary = () =>
  api.get("/api/metrics/summary/today");

export const getMetricsHistory = (days = 7) =>
  api.get(`/api/metrics/history?days=${days}`);