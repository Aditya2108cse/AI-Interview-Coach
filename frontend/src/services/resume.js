import api from "./api";

export const getATS = async () => {
  const response = await api.get("/resume/ats");
  return response.data;
};