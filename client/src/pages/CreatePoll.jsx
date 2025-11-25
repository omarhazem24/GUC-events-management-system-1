import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPendingBoothApplications, createPoll } from "../api";
import useAuth from "../hooks/useAuth";
import "../css/Bazaars.css";
import "../css/Trips.css"

export default function CreatePoll() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [selectedApplications, setSelectedApplications] = useState([]);

  useEffect(() => {
    if (!user) return;
    
    if (user.role !== "Events Office" && user.role !== "Admin") {
      navigate("/");
      return;
    }

    const fetchApplications = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getPendingBoothApplications();
        setApplications(res.data?.applications || []);
      } catch (err) {
        console.error("Failed to load applications:", err);
        setError("Failed to load pending booth applications.");
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, [user, navigate]);

  const toggleApplication = (appId) => {
    setSelectedApplications(prev => {
      if (prev.includes(appId)) {
        return prev.filter(id => id !== appId);
      } else {
        return [...prev, appId];
      }
    });
  };

  const checkDateOverlap = (app1, app2) => {
    const start1 = new Date(app1.start_date);
    const end1 = new Date(app1.end_date);
    const start2 = new Date(app2.start_date);
    const end2 = new Date(app2.end_date);
    
    return start1 <= end2 && start2 <= end1;
  };

  const getGroupedByDates = () => {
    const selectedApps = applications.filter(app => selectedApplications.includes(app._id));
    if (selectedApps.length === 0) return [];

    // Group applications by overlapping date ranges
    const groups = [];
    
    for (const app of selectedApps) {
      let addedToGroup = false;
      
      for (const group of groups) {
        // Check if this app overlaps with any app in the group
        const overlaps = group.some(groupApp => checkDateOverlap(app, groupApp));
        if (overlaps) {
          group.push(app);
          addedToGroup = true;
          break;
        }
      }
      
      if (!addedToGroup) {
        groups.push([app]);
      }
    }
    
    return groups;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !startDate || !endDate) {
      setError("Title, start date, and end date are required");
      return;
    }

    if (selectedApplications.length < 2) {
      setError("Please select at least 2 vendor applications");
      return;
    }

    const selectedApps = applications.filter(app => selectedApplications.includes(app._id));
    const firstApp = selectedApps[0];
    const start = new Date(firstApp.start_date);
    const end = new Date(firstApp.end_date);

    // Verify all selected apps have overlapping dates
    for (const app of selectedApps) {
      const appStart = new Date(app.start_date);
      const appEnd = new Date(app.end_date);
      
      if (!(appStart <= end && appEnd >= start)) {
        setError("All selected vendors must have overlapping booth durations");
        return;
      }
    }

    setCreating(true);
    setError(null);

    try {
      await createPoll({
        title,
        description,
        start_date: startDate,
        end_date: endDate,
        vendor_ids: selectedApplications
      });

      alert("Poll created successfully!");
      navigate("/polls");
    } catch (err) {
      console.error("Failed to create poll:", err);
      setError(err.response?.data?.message || "Failed to create poll");
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="bzr-shell">
        <div className="bzr-alert">Loading...</div>
      </div>
    );
  }

  const groupedApps = getGroupedByDates();

  return (
    <div className="bzr-shell">
      <div className="bzr-header">
        <div className="bzr-title">
          <h1>Create Poll</h1>
          <p>Create a poll for vendors requesting booths during the same durations</p>
        </div>
        <div className="bzr-actions">
          <button className="bzr-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>

      {error && <div className="bzr-alert danger">{error}</div>}

      <form onSubmit={handleSubmit} style={{ maxWidth: 800, margin: "18px auto 0" }}>
        <div className="create">
          <div className="bzr-card-head">
            <h2>Poll Details</h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>
                Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Vendor Selection for Spring Festival"
                required
                style={{ width: "100%", padding: 8, fontSize: 14 }}
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description for the poll"
                rows={3}
                style={{ width: "100%", padding: 8, fontSize: 14, resize: "vertical" }}
              />
            </div>

            <div className="create" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div>
                <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>
                  Poll Start Date *
                </label>
                <input
                  type="datetime-local"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                  style={{ width: "100%", padding: 8, fontSize: 14 }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: 4, fontWeight: 500 }}>
                  Poll End Date *
                </label>
                <input
                  type="datetime-local"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                  style={{ width: "100%", padding: 8, fontSize: 14 }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bzr-card" style={{ marginTop: 16 }}>
          <div className="bzr-card-head">
            <h2>Select Vendors</h2>
            <small style={{ opacity: 0.7 }}>
              Selected: {selectedApplications.length} vendor(s)
            </small>
          </div>

          <div style={{ marginTop: 12 }}>
            <p style={{ marginBottom: 12, opacity: 0.8 }}>
              Select at least 2 vendors with overlapping booth durations to create a poll.
            </p>

            {applications.length === 0 ? (
              <div style={{ padding: 20, textAlign: "center", opacity: 0.7 }}>
                No pending booth applications found
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {applications.map((app) => {
                  const isSelected = selectedApplications.includes(app._id);
                  const selectedApps = applications.filter(a => selectedApplications.includes(a._id));
                  const hasOverlap = selectedApps.length === 0 || selectedApps.some(a => checkDateOverlap(app, a));

                  return (
                    <div
                      key={app._id}
                      style={{
                        padding: 12,
                        border: isSelected ? "2px solid #212ff3ff" : "1px solid #e0e0e0",
                        borderRadius: 8,
                        background: isSelected ? "#f0f7ff" : "white",
                        cursor: "pointer",
                        opacity: selectedApps.length > 0 && !hasOverlap ? 0.5 : 1
                      }}
                      onClick={() => {
                        if (selectedApps.length === 0 || hasOverlap) {
                          toggleApplication(app._id);
                        }
                      }}
                    >
                      <div className="bzr-card-poll-header" style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            if (selectedApps.length === 0 || hasOverlap) {
                              toggleApplication(app._id);
                            }
                          }}
                          disabled={selectedApps.length > 0 && !hasOverlap}
                        />
                        <div className="bzr-card-poll" style={{ flex: 1 }}>
                          <strong>{app.company_name}</strong>
                          <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
                            <div>Booth Size: {app.booth_size}</div>
                            <div>
                              Dates: {new Date(app.start_date).toLocaleDateString()} - {new Date(app.end_date).toLocaleDateString()}
                            </div>
                            <div>Booth Name: {app.name}</div>
                          </div>
                        </div>
                      </div>
                      {selectedApps.length > 0 && !hasOverlap && (
                        <small style={{ display: "block", marginTop: 4, color: "#f44336" }}>
                          This vendor's dates don't overlap with selected vendors
                        </small>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div style={{ marginTop: 16, display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button
            type="button"
            className="bzr-btn ghost"
            onClick={() => navigate(-1)}
            disabled={creating}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bzr-btn primary"
            disabled={creating || selectedApplications.length < 2}
          >
            {creating ? "Creating..." : "Create Poll"}
          </button>
        </div>
      </form>
    </div>
  );
}

