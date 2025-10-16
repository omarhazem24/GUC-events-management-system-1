import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteConference, getConferences } from "../api.js";
import "../css/Trips.css";
import "../css/conference.css";
import useAuth from "../hooks/useAuth.js";

export default function ConferenceList() {
  const { user } = useAuth();
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if(!user) return;
    if(!["Events Office"].includes(user.role)){
      navigate("/");
      return;
    }
    const fetchConferences = async () => {
      try {
        const res = await getConferences();
        setConferences(res.data.conferences || []);
      } catch (err) {
        console.error("Error fetching conferences:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchConferences();
  }, [user]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conference? This action cannot be undone."
    );
    
    if (confirmed) {
      try {
        await deleteConference(id);
        setConferences((prev) => prev.filter((conf) => conf._id !== id));
        alert("Conference deleted successfully!");
      } catch (error) {
        console.error("Error deleting conference:", error);
        alert("Failed to delete conference. Please try again.");
      }
    }
  };

  if (loading) return <div className="trips-alert">Loading conferences...</div>;

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Conferences</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate("/event-office-dashboard")}>Back</button>
          <button className="trips-btn primary" onClick={() => navigate("/conference/new")}>New Conference</button>
        </nav>
      </header>

      {conferences.length === 0 ? (
        <div className="trips-empty">
          <h3>No conferences found</h3>
          <p>Create your first conference to get started.</p>
        </div>
      ) : (
        <section className="trips-list">
          {conferences.map((conf) => (
            <article key={conf._id} className="trip-details">
              <h4 style={{ margin: 0 }}>{conf.name}</h4>
              <p>{conf.shortDescription}</p>
              <p>
                <strong>Date:</strong> {new Date(conf.startDate).toLocaleDateString()} – {new Date(conf.endDate).toLocaleDateString()}
              </p>
              <p>
                <strong>Time:</strong> {conf.startTime} – {conf.endTime}
              </p>
              {conf.websiteLink && (
                <p>
                  <a href={conf.websiteLink} target="_blank" rel="noreferrer" className="website-link">Website</a>
                </p>
              )}
              <div className="trip-actions">
                <button className="trips-btn" onClick={() => navigate(`/conference/${conf._id}/edit`)}>Edit</button>
                <button className="trips-btn danger" onClick={() => handleDelete(conf._id)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
