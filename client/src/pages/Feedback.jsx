import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function FeedbackPage() {
  const navigate = useNavigate();
  const [view, setView] = useState("comments"); // "comments" or "ratings"

  return (
    <div className="trips">

      {/* Top Nav */}
      <div className="trips-header" style={{ marginBottom: "32px" }}>
        <div className="trips-title">
          <h1>Feedback</h1>
        </div>
        <div className="trips-actions">
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>Back</button>
          <button className="trips-btn ghost" onClick={() => navigate("/")}>Home</button>
        </div>
      </div>

      {/* Toggle Buttons */}
      <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginBottom: "24px" }}>
        <button
          className={`trips-btn ${view === "comments" ? "primary" : "ghost"}`}
          onClick={() => setView("comments")}
        >
          Comments
        </button>

        <button
          className={`trips-btn ${view === "ratings" ? "primary" : "ghost"}`}
          onClick={() => setView("ratings")}
        >
          Rating
        </button>
      </div>

      {/* Page Content */}
      {view === "comments" && (
        <div className="trip-details">
          <h4>User Comments</h4>
          <p>No comments yet — be the first to leave feedback!</p>
        </div>
      )}

      {view === "ratings" && (
        <div className="trip-details">
          <h4>Ratings</h4>
          <p>No ratings available yet.</p>
        </div>
      )}

    </div>
  );
}