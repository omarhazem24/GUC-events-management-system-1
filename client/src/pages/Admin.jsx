import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import ViewLoyalty from "../components/ViewLoyalty";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

export default function AdminLanding() {
  const navigate = useNavigate();
  const { user, setUser, setToken } = useAuth();

  useEffect(() => {
    if (!user) return;
  }, [user]);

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
    <div className="trips">
      <header className="trips-header">
        <h1>Admin Dashboard</h1>
        <nav>
          <button onClick={goHome} className="trips-btn ghost">
            Home
          </button>

          <button
            onClick={() => navigate("/getUserNotifications")}
            className="trips-btn ghost"
          >
            Notifications
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      <main className="trips-list">
        <article
          className="trip-details"
          onClick={() => navigate("/unverified-users")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Unverified Users</h4>
          <p>Verify staff accounts and roles</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/getAllUsers")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>All Users</h4>
          <p>View and manage all registered users.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/events-management")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Events Management</h4>
          <p>Comprehensive overview of all events across the platform.</p>
        </article>

        {/*appears to be incorrectly added to admin dashboard*/}
        {/* <article className="trip-details" onClick={() => navigate("/getAllWorkshops")} role="button" tabIndex={0} style={{ textAlign: "center" }}>
          <h4>All Workshops</h4>
          <p>View and manage all Workshop requests.</p>
        </article> */}

        <article
          className="trip-details"
          onClick={() => navigate("/Applications")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>All Applications</h4>
          <p>View and manage all Applications.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/super-users")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Super Users</h4>
          <p>Create and delete Admin and Event Office accounts</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/events")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Events</h4>
          <p>Browse all events</p>
        </article>
      </main>

      <div style={{ marginTop: 16 }}>
        <h2>Promo Codes</h2>
        <ViewLoyalty />
      </div>
    </div>
  );
}
