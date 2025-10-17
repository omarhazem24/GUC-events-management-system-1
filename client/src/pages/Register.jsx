import { useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../api";
import "../css/Trips.css";
import "../css/Register.css";

export default function Register() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    reg_id: "",
  });
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await registerUser(form);
      setMessage(res.data.message);
    } catch (err) {
      if(err.response){
        setMessage(err.response.data.message);
      }else{
        setMessage("error creating user");
      }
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
          <h1>Register</h1>
          <form onSubmit={handleSubmit}>
            {/* Role selection */}
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              required
            >
              <option value="">
                Select Role
              </option>
              {["Student", "TA", "Professor", "Staff", "Vendor"].map(
                (roleOption) => (
                  <option key={roleOption} value={roleOption}>
                    {roleOption}
                  </option>
                )
              )}
            </select>

            {/* Conditional field rendering */}
            {form.role === "Vendor"
              ? ["email", "password", "company_name"].map((field) => (
                  <input
                    key={field}
                    type={field === "password" ? "password" : "text"}
                    name={field}
                    placeholder={field.replace("_", " ").toUpperCase()}
                    value={form[field]}
                    onChange={handleChange}
                    required
                  />
                ))
              : ["email", "password", "first_name", "last_name", "reg_id"].map(
                  (field) => (
                    <input
                      key={field}
                      type={field === "password" ? "password" : "text"}
                      name={field}
                      placeholder={field.replace("_", " ").toUpperCase()}
                      value={form[field]}
                      onChange={handleChange}
                      required
                    />
                  )
                )}

            <button type="submit" className="trips-btn success">Register</button>
          </form>
          {message && <p className="message">{message}</p>}
        </div>
      </div>
    </div>
  );
}
