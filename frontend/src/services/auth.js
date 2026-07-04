import api from "./api";

export const registerUser = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);

  // Save JWT Token
  localStorage.setItem(
    "token",
    response.data.access_token
  );

  return response.data;
};

// Fetch logged-in user
export const fetchCurrentUser = async () => {
  const response = await api.get("/auth/me");

  localStorage.setItem(
    "user",
    JSON.stringify(response.data)
  );

  return response.data;
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getToken = () => {
  return localStorage.getItem("token");
};

export const getUser = () => {
  const user = localStorage.getItem("user");

  return user ? JSON.parse(user) : null;
};

export const isLoggedIn = () => {
  return !!localStorage.getItem("token");
};