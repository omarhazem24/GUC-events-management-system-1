import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  acceptApplication,
  getAllApplications,
  rejectApplication,
} from "../api";
import "../css/Workshops.css"; // Reuse your existing card styles

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const data = await getAllApplications();
        // console.log(data.data);
        setApplications(data.data || []);
      } catch (error) {
        console.error("Error fetching applications:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  return (
    <div className="workshops-page">
      {/* ===== Header ===== */}
      <header className="workshops-header2">
        <h1>All Applications</h1>
        <button className="create-btn" onClick={() => navigate(-1)}>
          Back
        </button>
      </header>

      {/* ===== Application List ===== */}
      <section className="workshops-list">
        {loading ? (
          <p className="loading-text">Loading applications...</p>
        ) : applications.length === 0 ? (
          <p className="no-workshops">No applications found.</p>
        ) : (
          <div className="workshops-grid">
            {applications.map((app) => (
              <div key={app._id} className="workshop-card">
                <p>
                  <strong>Bazaar:</strong>{" "}
                  {app.bazaar?._id || app.bazaar || "N/A"}
                </p>

                <p>
                  <strong>Vendor:</strong> {app.vendor_id || "N/A"}
                </p>

                <p>
                  <strong>Booth Size:</strong> {app.booth_size || "N/A"}
                </p>

                <p>
                  <strong>Names:</strong>{" "}
                  {Array.isArray(app.names) && app.names.length > 0
                    ? app.names.join(", ")
                    : "N/A"}
                </p>

                <p>
                  <strong>Emails:</strong>{" "}
                  {Array.isArray(app.emails) && app.emails.length > 0
                    ? app.emails.join(", ")
                    : "N/A"}
                </p>

                <p>
                  <strong>Submitted on:</strong>{" "}
                  {app.submitted_at
                    ? new Date(app.submitted_at).toLocaleDateString()
                    : "Unknown"}
                </p>

                {app.status && (
                  <p className={`status ${app.status.toLowerCase()}`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </p>
                )}

                {/* Show buttons only if pending */}
                {app.status === "pending" && (
                  <div className="action-buttons" style={{ marginTop: "10px" }}>
                    <button
                      className="accept-btn"
                      onClick={async () => {
                        try {
                          await acceptApplication(app._id);
                          setApplications((prev) =>
                            prev.map((a) =>
                              a._id === app._id
                                ? { ...a, status: "approved" }
                                : a
                            )
                          );
                        } catch (err) {
                          console.error("Error accepting application:", err);
                        }
                      }}
                    >
                      ✅ Accept
                    </button>

                    <button
                      className="reject-btn"
                      style={{ marginLeft: "10px" }}
                      onClick={async () => {
                        try {
                          await rejectApplication(app._id);
                          setApplications((prev) =>
                            prev.map((a) =>
                              a._id === app._id
                                ? { ...a, status: "rejected" }
                                : a
                            )
                          );
                        } catch (err) {
                          console.error("Error rejecting application:", err);
                        }
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Applications;
