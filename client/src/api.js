import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // backend
});

// Example endpoints
export const registerUser = (data) => API.post("/register", data);
export const loginUser = (data) => API.post("/login", data);
export const logoutUser = () => API.post("/logout");
export const fetchUser = (id) => API.post(`/fetch/${id}`);
export const getAllUsers = () => API.get("/getAllUsers");

export const getBazaars = () => API.get("/bazaars");
export const getBazaar = (id) => API.get(`/bazaars/${id}`);
export const createBazaar = (data) => API.post("/bazaars", data);
export const updateBazaar = (id, data) => API.put(`/bazaars/${id}`, data);
export const deleteBazaar = (id) => API.delete(`/bazaars/${id}`);

export default API;
