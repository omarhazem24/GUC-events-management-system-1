import { Link, useNavigate } from "react-router-dom";
import "../css/Admin.css";

export default function AdminLanding() {
  const navigate = useNavigate();
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/"); // redirect to login after logout
  };
  const goHome = () => {
    navigate("/");
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <nav>
          <button onClick={goHome} className="nav-button">
            Home
          </button>
          <button onClick={handleLogout} className="nav-button">
            Logout
          </button>
        </nav>
      </header>

      <main className="admin-container">
        <h2>Welcome, Admin!</h2>
        <p>Manage users, events, and system settings from here.</p>

        <div className="admin-cards">
          <Link to="/getAllUsers" className="admin-card">
            <h3>All Users</h3>
            <p>View and manage all registered users.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
