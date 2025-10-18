import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  acceptApplication,
  acceptBoothApplication,
  getAllApplications,
  rejectApplication,
  rejectBoothApplication,
} from "../api";
import "../css/Trips.css";
import "../css/Workshops.css"; // Reuse your existing card styles
import useAuth from "../hooks/useAuth";

const Applications = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if(!user) return;
    if(!["Events Office", "Admin"].includes(user.role)) {
      navigate("/");
      return;
    }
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
  }, [user]);

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Applications</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
        </nav>
      </header>

      {loading ? (
        <div className="trips-alert">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="trips-empty">
          <h3>No applications found</h3>
          <p>Vendor applications will appear here.</p>
        </div>
      ) : (
        <section className="trips-list">
          {applications.map((app) => (
            <article key={app._id} className="trip-details">
              {/* { app.bazaar_name &&
              <p>
                <strong>Bazaar ID:</strong>{" "}
                {app.bazaar?._id || app.bazaar || "N/A"}
              </p>
              } */}
              { app.event_type === "Platform Booth" &&
                <p>
                  <strong>Platform Booth Name:</strong> {app.name|| "N/A"}
                </p>
              }
              { app.bazaar_name &&
                <p>
                  <strong>Bazaar Name:</strong> {app.bazaar_name || "N/A"}
                </p>
              }
              <p>
                <strong>Vendor:</strong> {app.company_name || "N/A"}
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
                <p>
                  <strong>Status:</strong>{" "}
                  <span className={`bzr-status ${app.status.toLowerCase()}`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                </p>
              )}

              {app.status === "pending" && (
                <div className="trip-actions">
                  <button
                    className="trips-btn success"
                    onClick={async () => {
                      try {
                        if (app.event_type == "Platform Booth") {
                          await acceptBoothApplication(app._id);
                        } else {
                          await acceptApplication(app._id);
                        }
                        setApplications((prev) =>
                          prev.map((a) =>
                            a._id === app._id ? { ...a, status: "approved" } : a
                          )
                        );
                      } catch (err) {
                        console.error("Error accepting application:", err);
                      }
                    }}
                  >
                    Accept
                  </button>
                  <button
                    className="trips-btn danger"
                    onClick={async () => {
                      try {
                        if (app.event_type == "Platform Booth") {
                          await rejectBoothApplication(app._id);
                        } else {
                          await rejectApplication(app._id);
                        }
                        setApplications((prev) =>
                          prev.map((a) =>
                            a._id === app._id ? { ...a, status: "rejected" } : a
                          )
                        );
                      } catch (err) {
                        console.error("Error rejecting application:", err);
                      }
                    }}
                  >
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default Applications;
