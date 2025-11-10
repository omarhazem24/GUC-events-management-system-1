import { useEffect, useState } from "react";
import useAuth from "../hooks/useAuth";

export default function FeedbackModal({ event, onClose }) {
  const { user } = useAuth();

  useEffect(() => {
    if (!event) return;
  }, [event]);

  const [mode, setMode] = useState("ratings"); // 'comments' | 'ratings'

  const { comments = [], ratings = [] } = event;

  const overlayStyle = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(4px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  };

  const modalStyle = {
    background: "var(--panel)",
    border: `1px solid var(--border)`,
    width: "min(900px, 90vw)",
    height: "min(85vh, 700px)",
    borderRadius: "20px",
    display: "flex",
    flexDirection: "column",
    padding: "20px",
    boxShadow: "var(--shadow)",
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "16px",
  };

  const closeButtonStyle = {
    background: "none",
    border: "none",
    color: "var(--text)",
    fontSize: "22px",
    cursor: "pointer",
  };

  const toggleContainer = {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "16px",
  };

  const contentStyle = {
    overflowY: "auto",
    paddingRight: "6px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  };

  const ratingBubble = {
    background: "var(--card)",
    border: `1px solid var(--border)`,
    padding: "16px",
    borderRadius: "14px",
    boxShadow: "var(--shadow)",
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>Feedback</h2>
          <button onClick={onClose} style={closeButtonStyle}>
            ✕
          </button>
        </div>

        {/* Toggle */}
        <div style={toggleContainer}>
          <button
            className={`trips-btn ${mode === "comments" ? "primary" : ""}`}
            onClick={() => setMode("comments")}
          >
            Comments
          </button>
          <button
            className={`trips-btn ${mode === "ratings" ? "primary" : ""}`}
            onClick={() => setMode("ratings")}
          >
            Ratings
          </button>
        </div>

        {/* Content Area */}
        <div style={contentStyle}>
          {mode === "ratings" &&
            ratings.length > 0 &&
            ratings.map((r, i) => (
              <div key={i} style={ratingBubble}>
                <strong style={{ fontSize: "1.1rem" }}>{r.created_by}</strong>
                <p style={{ marginTop: "4px" }}>{r.content}/5</p>

                {user.role === "Admin" && (
                  <button
                    className="trips-btn danger"
                    style={{ marginTop: "8px" }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}

          {mode === "ratings" && ratings.length === 0 && (
            <p style={{ opacity: 0.6 }}>No ratings yet.</p>
          )}

          {mode === "comments" &&
            comments.length > 0 &&
            comments.map((c, i) => (
              <div key={i} style={ratingBubble}>
                <strong style={{ fontSize: "1.1rem" }}>{c.author}</strong>
                <p style={{ marginTop: "4px" }}>{c.text}</p>

                {user.role === "Admin" && (
                  <button
                    className="trips-btn danger"
                    style={{ marginTop: "8px" }}
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}

          {mode === "comments" && comments.length === 0 && (
            <p style={{ opacity: 0.6 }}>No comments yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
