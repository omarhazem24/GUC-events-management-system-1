import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // backend base URL
});

// Example endpoints
export const registerUser = (data) => API.post("/user/register", data);
export const loginUser = (data) => API.post("/user/login", data);
export const logoutUser = (data) => API.post("/user/logout", data);
export const fetchUser = (id) => API.post(`/admin/fetch/${id}`);
export const fetchByToken = (id) => API.post(`/user/fetchByToken/${id}`);
export const getAllUsers = () => API.get("/admin/getAllUsers");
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
export const getConferences = () => API.get("/api/conferences");
export const getConference = (id) => API.get(`/api/conferences/${id}`);
export const createConference = (data) => API.post("/api/conferences", data);
export const updateConference = (id, data) =>
  API.put(`/api/conferences/${id}`, data);

export default API;
