import { useEffect, useState } from "react";
import { deleteComment, postComment } from "../api";
import "../css/Feedback.css";
import useAuth from "../hooks/useAuth";

export default function FeedbackModal({
  event,
  onClose,
  inRegistered = false,
}) {
  const { user } = useAuth();

  useEffect(() => {
    if (!event || !user) return;
  }, [event]);

  const [mode, setMode] = useState("comments"); // 'comments' | 'ratings'

  const { ratings = [] } = event;

  const allowed_comment = ["Staff", "Student", "TA", "Professor"];
  const can_comment = allowed_comment.includes(user.role);
  const [comments, setComments] = useState(event.comments || []);

  const handleSubmit = async (e) => {
    const formData = new FormData(e.target);
    const text = formData.get("comment").trim();
    if (!text) return;

    console.log("prerequest");
    try {
      const new_comment = {
        email: user.email,
        content: text,
        event_type: event.event_type,
        event_id: event._id,
      };
      const res = await postComment(new_comment);
      console.log("response", res);

      const createdComment = res.data;
      console.log("created comment", createdComment);
      setComments((prev) => [...prev, createdComment]);
      console.log("all comments", comments);

      // Clear input
      e.target.reset();
    } catch (err) {
      console.error(err);
    }
  };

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
    flex: 1, // <-- lets this section expand
    overflowY: "auto",
    paddingRight: "6px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    background: "none",
  };

  const handleDelete = async (commentId, event_type, event_id, email) => {
    try {
      await deleteComment({
        comment_id: commentId,
        type: event_type,
        event_id: event_id,
        email: email,
      }); // backend call
      setComments((prev) => prev.filter((c) => c._id !== commentId)); // remove locally
    } catch (err) {
      console.error("Delete failed", err);
    }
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
                <strong style={{ fontSize: "1.1rem" }}>{c.created_by}</strong>
                <p style={{ marginTop: "4px" }}>{c.content}</p>

                {user.role === "Admin" && (
                  <button
                    className="trips-btn danger"
                    style={{ marginTop: "8px" }}
                    onClick={() =>
                      handleDelete(
                        c._id,
                        c.event_type,
                        c.event_id,
                        c.created_by
                      )
                    }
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

        {mode === "comments" && inRegistered && (
          <form
            className="feedback-comment-bar"
            onSubmit={(e) => {
              e.preventDefault(); // prevent modal refresh
              handleSubmit(e);
            }}
          >
            <textarea
              name="comment"
              className="feedback-comment-input"
              placeholder="Write a comment..."
              onInput={(e) => {
                e.target.style.height = "auto"; // Reset height
                e.target.style.height = `${e.target.scrollHeight}px`; // Grow to fit text
              }}
            />
            <button className="feedback-post-btn" type="submit">
              Post
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
