import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import ViewLoyalty from "../components/ViewLoyalty";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";

export default function StudentDashboard() {
  const { user, token, setUser, setToken } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  useEffect(() => {
    if (!user) return;
  }, [user]);

  const goHome = () => {
    navigate("/");
  };

  const goToCourts = () => {
    navigate("/courts");
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Student Dashboard</h1>
        <nav>
          <button onClick={goHome} className="trips-btn ghost">
            Home
          </button>
          {!["Events Office", "Admin", "Vendor"].includes(user.role) && (
            <button
              onClick={() => navigate("/FavList")}
              className="trips-btn"
              style={{ marginRight: "8px" }}
            >
              Favourites List
            </button>
          )}
          <button
            className="trips-btn ghost"
            onClick={() => navigate("/my-registered-events")}
          >
            My Registered Events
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
          onClick={goToCourts}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Book a Court</h4>
          <p>
            Reserve sports courts with real-time availability and instant
            confirmation.
          </p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/viewGymSessions")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Gym Sessions</h4>
          <p>Browse upcoming sessions, check capacity, and secure your spot.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/events")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Events</h4>
          <p>Explore workshops, trips, bazaars, and more across the campus.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/polls")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Vote in Polls</h4>
          <p>Vote for vendors to set up booths in the platform.</p>
        </article>
      </main>
      <div style={{ marginTop: 16 }}>
        <h2>Promo Codes</h2>
        <ViewLoyalty />
      </div>
    </div>
  );
}
