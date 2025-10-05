import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // backend
});

// Example endpoints
export const registerUser = (data) => API.post("/register", data);
export const loginUser = (data) => API.post("/login", data);
export const logoutUser = (data) => API.post("/logout", data);
export const fetchUser = (id) => API.post(`/fetch/${id}`);
export const fetchByToken = (id) => API.post(`/fetchByToken/${id}`);
export const getAllUsers = () => API.get("/getAllUsers");
export const getAllProfessors = () => API.post("/getAllProfessors");
export const createWorkShop = (data) => API.post("/createWorkShop", data);
export const getWorkShop = (id) => API.post(`/getWorkShop/${id}`);
export const updateWorkShop = (id, data) =>
  API.post(`/updateWorkShop/${id}`, data);
export const getProfessorWorkShops = (data) =>
  API.post("/getProfessorWorkShops", data);

export const getBazaars = () => API.get("/bazaars");
export const getBazaar = (id) => API.get(`/bazaars/${id}`);
export const createBazaar = (data) => API.post("/bazaars", data);
export const updateBazaar = (id, data) => API.put(`/bazaars/${id}`, data);
export const deleteBazaar = (id) => API.delete(`/bazaars/${id}`);

export default API;
