import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { deleteConference, getConferences } from "../api.js";
import "../css/conference.css";

export default function ConferenceList() {
  const [conferences, setConferences] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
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
  }, []);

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

  if (loading) return <p>Loading conferences...</p>;

  return (
    <div className="conference-page">
      <header className="conference-header">
        <h1>🎓 Conferences</h1>
        <div className="header-buttons">
          <button
            className="create-btn"
            onClick={() => navigate("/conference/new")}
          >
            ➕ Create New Conference
          </button>
          <button
            className="create-btn"
            onClick={() => navigate("/event-office-dashboard")}
          >
            Back
          </button>
        </div>
      </header>

      <div className="conference-list">
        {conferences.length === 0 ? (
          <p>No conferences found.</p>
        ) : (
          <div className="card-grid">
            {conferences.map((conf) => (
              <div key={conf._id} className="conference-card">
                <h3>{conf.name}</h3>
                <p>{conf.shortDescription}</p>
                <p>
                  <b>Date:</b> {new Date(conf.startDate).toLocaleDateString()} -{" "}
                  {new Date(conf.endDate).toLocaleDateString()}
                </p>
                <p>
                  <b>Time:</b> {conf.startTime} - {conf.endTime}
                </p>
                <a
                  href={conf.websiteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="website-link"
                >
                  🌐 Visit Website
                </a>
                <div className="card-buttons">
                  <button
                    className="edit-btn"
                    onClick={() => navigate(`/conference/${conf._id}/edit`)}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(conf._id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
