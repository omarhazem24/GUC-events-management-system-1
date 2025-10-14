import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import "../css/Home.css";
import useAuth from "../hooks/useAuth";

export default function Home() {
  const navigate = useNavigate();
  const { user, token, setUser, setToken } = useAuth();

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  const handleDashboard = async () => {

    const role = user.role;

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
          <Link to="/events" className="admin-card">
            <h3>Browse Events</h3>
          </Link>
      </main>

      <footer>© {new Date().getFullYear()} Events. All rights reserved.</footer>
    </div>
  );
}
