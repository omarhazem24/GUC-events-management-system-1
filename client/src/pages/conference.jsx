import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getConferences } from "../api.js";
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
                <button
                  className="edit-btn"
                  onClick={() => navigate(`/conference/${conf._id}/edit`)}
                >
                  ✏️ Edit
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
