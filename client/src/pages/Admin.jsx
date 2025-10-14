import { Link, useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import "../css/Admin.css";
import useAuth from "../hooks/useAuth";

export default function AdminLanding() {
  const navigate = useNavigate();
  const { user, setUser, setToken } = useAuth();

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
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
        <p>Manage users, events, and system settings from here</p>
      </div>
      <main className="admin-container">

        <div className="admin-cards">
          <Link to="/unverified-users" className="admin-card">
            <h3>Unverified Users</h3>
            <p>Verify staff accounts and roles</p>
          </Link>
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
          <Link to="/super-users" className="admin-card">
            <h3>Super Users</h3>
            <p>Create and delete Admin and Event Office accounts</p>
          </Link>
          <Link to="/events" className="admin-card">
            <h3>View Events</h3>
            <p>Browse all events</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
