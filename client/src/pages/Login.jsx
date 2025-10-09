import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api"; // your axios/fetch wrapper
import "../css/Register.css"; // use same styling
import useAuth from "../hooks/useAuth.js"

export default function Login() {
  const { setUser, setToken } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    email: "",
    password: "",
    role: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser(form);

      // Save token in localStorage
      localStorage.setItem("token", res.data.token);

      setMessage(res.data.message);

      setUser(res.data.user);
      setToken(res.data.token);

      const role = res.data.user.role;

      if (role == "Admin") {
        navigate("/admin");
      } else if (role == "Professor") {
        navigate("/professor");
      } else {
        navigate("/");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="register-page">
      <header className="register-header">
        <Link to="/" className="home-button">
          Home
        </Link>
      </header>

      <div className="register-container">
        <div className="register-card">
          <h1>Login</h1>
          <form onSubmit={handleSubmit}>
            {/* Email and Password */}
            {["email", "password"].map((field) => (
              <input
                key={field}
                type={field === "password" ? "password" : "text"}
                name={field}
                placeholder={field.replace("_", " ").toUpperCase()}
                value={form[field]}
                onChange={handleChange}
                required
              />
            ))}

            <button type="submit">Login</button>
          </form>
          {message && <p className="message">{message}</p>}
        </div>
      </div>
    </div>
  );
}
