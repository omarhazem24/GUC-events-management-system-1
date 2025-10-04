import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000", // backend
});

// Example endpoints
export const registerUser = (data) => API.post("/register", data);
export const fetchUser = (id) => API.post(`/fetch/${id}`);
export const testBoom = () => API.get("/boom");

export default API;
