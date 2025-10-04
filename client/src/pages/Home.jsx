import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/Home.css";

export default function Home() {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Check if user is logged in
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/"); // redirect to login after logout
  };

  return (
    <div className="container">
      <header className="navbar">
        <h1>Events</h1>
        <nav>
          {token ? (
            <button onClick={handleLogout} className="register-button">
              Logout
            </button>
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
