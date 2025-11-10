import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser } from "../api";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";
import ViewLoyalty from "../components/ViewLoyalty";

const EventOfficeDashboard = () => {
  const { user, setUser, setToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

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

  useEffect(() => {
    if (!user) return;
    setLoading(false);
  }, [user]);

  if (loading)
    return <div className="text-center mt-10 text-lg">Loading...</div>;

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Welcome, {user?.first_name || "Event Office"}</h1>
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
          onClick={() => navigate("/conferences")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Conferences</h4>
          <p>Plan and oversee academic conferences.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/getAllWorkshops")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Workshops</h4>
          <p>Plan and oversee academic Workshops.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/Applications")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Applications</h4>
          <p>Plan and oversee bazaar Applications.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/gymSessions")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Create Gym Sessions</h4>
          <p>View and manage gym sessions.</p>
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
          onClick={() => navigate("/trips")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Trips</h4>
          <p>View and manage trips.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/bazaar")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Bazaars</h4>
          <p>Create, edit, and oversee all bazaar events.</p>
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
};

export default EventOfficeDashboard;
