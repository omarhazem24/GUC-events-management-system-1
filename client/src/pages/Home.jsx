import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchByToken, logoutUser } from "../api";
import "../css/Home.css";

export default function Home() {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const handleDashboard = async () => {

  const token = localStorage.getItem("token");
  const record = await fetchByToken(token);
  const role = record.data.user.role;
  console.log("User Role:", role);

  if (role === "Admin") {
    navigate("/admin");
  } else if (role === "Professor") {
    navigate("/professor");
  } else if (role === "Events Office") {
    navigate("/event-office-dashboard"); 
  } else if (role === "Vendor") {
    navigate("/vendor");
  } else if (role === "Student") {
    navigate("/student-dashboard");
  } else if (role === "TA") {
    navigate("/TADashboard");
  } else if (role === "Staff") {
    navigate("/StaffDashboard");
  } else {
    navigate("/");
  }
};

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    localStorage.removeItem("token");
    const record = await fetchByToken(token);
    const email = record.data.user.email;
    await logoutUser({ email });
    navigate("/");
  };

  return (
    <div className="container">
      <header className="navbar">
        <h1>Events</h1>
        <nav>
          {token ? (
            <>
              <button
                onClick={handleDashboard}
                className="register-button"
                style={{ marginRight: "8px" }}
              >
                Dashboard
              </button>
              <button onClick={handleLogout} className="register-button">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/register" className="register-button">
                Register
              </Link>
              <Link to="/login" className="register-button">
                Login
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="hero">
        <h2>Discover, Book & Enjoy Unforgettable Experiences</h2>
        <p>
          Find the best events happening around you — concerts, conferences,
          workshops, and more. Join a community that lives for experiences.
        </p>
      </main>

      <footer>© {new Date().getFullYear()} Events. All rights reserved.</footer>
    </div>
  );
}
