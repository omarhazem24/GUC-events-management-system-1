import { useState } from "react";
import { Link } from "react-router-dom";
import "../css/Home.css";

export default function Home() {
  const [message, setMessage] = useState("");

  return (
    <div className="container">
      <header className="navbar">
        <h1>Events</h1>
        <nav>
          <Link to="/register" className="register-button">
            Register
          </Link>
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
