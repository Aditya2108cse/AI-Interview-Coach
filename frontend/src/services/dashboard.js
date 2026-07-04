import api from "./api";

export const getDashboard = () =>
  api.get("/interview/dashboard");

export const getHistory = () =>
  api.get("/interview/history");

export const getReport = () =>
  api.get("/interview/report");

export const getLatestResume = () =>
  api.get("/resume/latest");