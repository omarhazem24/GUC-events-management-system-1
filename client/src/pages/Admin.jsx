import { Link, useNavigate } from "react-router-dom";
import { fetchByToken, logoutUser } from "../api";
import "../css/Admin.css";

export default function AdminLanding() {
  const navigate = useNavigate();
  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    localStorage.removeItem("token");
    const record = await fetchByToken(token);
    const email = record.data.user.email;
    await logoutUser({ email });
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
      <div className="admin-header-text">
        <h2>Welcome, Admin!</h2>
        <p>Manage users, events, and system settings from here.</p>
      </div>
      <main className="admin-container">
        <div className="admin-cards">
          <Link to="/getAllUsers" className="admin-card">
            <h3>All Users</h3>
            <p>View and manage all registered users.</p>
          </Link>

          <Link to="/events-management" className="admin-card">
            <h3>Events Management</h3>
            <p>Comprehensive overview of all events across the platform.</p>
          </Link>

          <Link to="/getAllWorkshops" className="admin-card">
            <h3>All Workshops</h3>
            <p>View and manage all Workshop requests.</p>
          </Link>

          <Link to="/Applications" className="admin-card">
            <h3>All Applications</h3>
            <p>View and manage all Applications.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
