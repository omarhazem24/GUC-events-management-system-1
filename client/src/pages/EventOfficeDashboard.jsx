import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchByToken, logoutUser } from "../api";
import "../css/EventOfficeDashboard.css";
import useAuth from "../hooks/useAuth";

const EventOfficeDashboard = () => {
  const { user, setUser, setToken } = useAuth();
  const [eventOffice, setEventOffice] = useState(null);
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
    const fetchData = async () => {
      try {
        const record = await fetchByToken(localStorage.getItem("token"));
        setEventOffice(record.data.user);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading)
    return <div className="text-center mt-10 text-lg">Loading...</div>;

  return (
    <div className="eventoffice-page">
      <header className="eventoffice-header">
        <h1>Welcome, {eventOffice?.first_name || "Event Office"}</h1>
        <div className="header-buttons">
          <button onClick={goHome} className="logout-button">
            Home
          </button>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
          
        </div>
      </header>

      <section className="eventoffice-container">
        <h2>Event Office Dashboard</h2>
        <div className="dashboard-cards">
          <div
            className="dashboard-card"
            onClick={() => navigate("/conferences")}
          >
            <h3> Manage Conferences</h3>
            <p>Plan and oversee academic conferences.</p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate("/getAllWorkshops")}
          >
            <h3> Manage Workshops</h3>
            <p>Plan and oversee academic Workshops.</p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => navigate("/Applications")}
          >
            <h3> Manage Applications</h3>
            <p>Plan and oversee bazaar Applications.</p>
          </div>
          <div
            className="dashboard-card"
            onClick={() => navigate("/gymSessions")}
          >
            <h3> Manage Gym Sessions</h3>
            <p>View and manage gym sessions.</p>
          </div>
          <div
            className="dashboard-card"
            onClick={() => navigate("/trips")}
          >
            <h3> Manage Trips</h3>
            <p>View and manage trips.</p>
          </div>
          <div className="dashboard-card" onClick={() => navigate("/bazaar")}>
            <h3> Manage Bazaars</h3>
            <p>Create, edit, and oversee all bazaar events.</p>
          </div>
          <div className="dashboard-card" onClick={() => navigate("/events")}>
            <h3>View Events</h3>
            <p>Browse all events</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EventOfficeDashboard;
