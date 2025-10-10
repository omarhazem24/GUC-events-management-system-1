import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchByToken, logoutUser } from "../api";
import "../css/EventOfficeDashboard.css";

const EventOfficeDashboard = () => {
  const [eventOffice, setEventOffice] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const handleLogout = async () => {
    const token = localStorage.getItem("token");
    localStorage.removeItem("token");
    const record = await fetchByToken(token);
    const email = record.data.user.email;
    await logoutUser({ email });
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
          <div className="dashboard-card" onClick={() => navigate("/bazaar")}>
            <h3>🎪 Manage Bazaars</h3>
            <p>Create, edit, and oversee all bazaar events.</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/trips")}>
            <h3>🚌 Manage Trips</h3>
            <p>Create and edit university trips and excursions.</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/conferences")}>
            <h3>🎤 Manage Conferences</h3>
            <p>Plan and oversee academic conferences.</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/gymSessions")}>
            <h3>🏋️ Gym Sessions</h3>
            <p>View, create, and schedule gym sessions.</p>
          </div>

          <div className="dashboard-card" onClick={() => navigate("/professor")}>
            <h3>🧑‍🏫 Review Workshops</h3>
            <p>Accept, reject, or request edits from professors.</p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => alert("Vendor Management coming soon!")}
          >
            <h3>🛍️ Vendor Management</h3>
            <p>View and manage vendor participation requests.</p>
          </div>

          <div
            className="dashboard-card"
            onClick={() => alert("Delete Events feature coming soon!")}
          >
            <h3>🗑️ Delete Events</h3>
            <p>Remove outdated or cancelled events.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default EventOfficeDashboard;
