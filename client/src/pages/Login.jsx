import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api";
import "../css/Register.css";
import useAuth from "../hooks/useAuth.js";

export default function Login() {
  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser(form);

      if (!res?.data?.token) {
        setMessage("Invalid response from server");
        return;
      }

      // ✅ Store token
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // ✅ Store user in global state
      setUser(res.data.user);
      setToken(res.data.token);

      setMessage(res.data.message || "Login successful");

      const role = res.data.user.role;

      // ✅ Redirect based on role
      if (role === "Admin") {
        navigate("/admin");
      } else if (role === "Professor") {
        navigate("/professor");
      } else if (role === "Events Office") {
        navigate("/event-office-dashboard");}
        else if (role === "Student") {
        navigate("/student-dashboard");
      } else if (role === "TA") {
        navigate("/TADashboard");
      } else if (role === "Staff") {
        navigate("/StaffDashboard");
      } else if (role === "Vendor") {
        navigate("/vendor");
      }else {
        navigate("/");
      }
    } catch (err) {
      console.error("Login error:", err);
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="register-page">
      <header className="register-header">
        <Link to="/" className="trips-btn ghost">
          Home
        </Link>
      </header>

      <div className="register-container">
        <div className="register-card">
          <h1>Login</h1>
          <form onSubmit={handleSubmit}>
            {["email", "password"].map((field) => (
              <input
                key={field}
                type={field === "password" ? "password" : "text"}
                name={field}
                placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
                value={form[field]}
                onChange={handleChange}
                required
              />
            ))}

            <button type="submit" className="trips-btn success">Login</button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>
      </div>
    </div>
  );
}
