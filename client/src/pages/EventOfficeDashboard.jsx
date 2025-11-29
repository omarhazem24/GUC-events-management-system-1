import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { logoutUser, exportRegistrations, getEventQr, getNameSuggestions, exportToXLSX } from "../api";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth";
import ViewLoyalty from "../components/ViewLoyalty";

const EventOfficeDashboard = () => {
  const { user, setUser, setToken } = useAuth();
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // XLSX Export State
  const [exportType, setExportType] = useState("bazaar");
  const [exporting, setExporting] = useState(false);

  // QR Code State
  const [qrType, setQrType] = useState("bazaar");
  const [qrEventName, setQrEventName] = useState("");
  const [qrSuggestions, setQrSuggestions] = useState([]);
  const [showQrSuggestions, setShowQrSuggestions] = useState(false);
  const [qrLoading, setQrLoading] = useState(false);

  const qrSuggestionsRef = useRef(null);

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    await logoutUser({ email: user.email });
    setToken(null);
    setUser(null);
    navigate("/");
  };

  const goHome = () => {
    navigate("/");
  };

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (qrSuggestionsRef.current && !qrSuggestionsRef.current.contains(event.target)) {
        setShowQrSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch suggestions for QR codes
  const fetchQrSuggestions = async (query, type) => {
    if (!query || query.length < 2) {
      setQrSuggestions([]);
      setShowQrSuggestions(false);
      return;
    }

    try {
      const res = await getNameSuggestions({ q: query, type: type });
      setQrSuggestions(res.data?.suggestions || []);
      setShowQrSuggestions(true);
    } catch (err) {
      console.error("Failed to fetch QR suggestions", err);
      setQrSuggestions([]);
    }
  };

  // Handle QR name change
  const handleQrNameChange = (value) => {
    setQrEventName(value);
    
    if (value.length >= 2) {
      fetchQrSuggestions(value, qrType);
    } else {
      setShowQrSuggestions(false);
      setQrSuggestions([]);
    }
  };

  // Handle XLSX export
  const handleExport = async () => {
    try {
      setExporting(true);
      
      const params = { type: exportType };

      console.log("Exporting with params:", params);
      
      let response;
      
      // Try exportToXLSX first, fallback to exportRegistrations
      try {
        console.log("Trying exportToXLSX endpoint...");
        response = await exportToXLSX(params);
      } catch (firstError) {
        console.log("exportToXLSX failed, trying exportRegistrations:", firstError);
        response = await exportRegistrations(params);
      }
      
      // Check if we got a valid response
      if (!response.data) {
        throw new Error("No data received from server");
      }
      
      // Get content type from response or use default
      const contentType = response.headers?.['content-type'] || 
                         response.headers?.['Content-Type'] ||
                         'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      
      // Create blob
      const blob = new Blob([response.data], { type: contentType });
      
      // Check blob size
      if (blob.size === 0) {
        throw new Error("Empty file received");
      }
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Try to get filename from response headers, or generate one
      const contentDisposition = response.headers?.['content-disposition'] || 
                               response.headers?.['Content-Disposition'];
      let filename = `events_${exportType}_export.xlsx`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      console.log("Export completed successfully");
      
    } catch (err) {
      console.error("Export failed:", err);
      
      // More specific error messages
      if (err.response) {
        if (err.response.status === 400) {
          alert("Bad request. The server didn't understand the request. Please check your parameters.");
        } else if (err.response.status === 404) {
          alert("Export endpoint not found. Please check the server configuration.");
        } else if (err.response.status === 500) {
          alert("Server error during export. Please try again later.");
        } else {
          alert(`Export failed: ${err.response.status} ${err.response.statusText}`);
        }
      } else if (err.request) {
        alert("No response from server. Please check your connection.");
      } else {
        alert(`Export failed: ${err.message}`);
      }
    } finally {
      setExporting(false);
    }
  };

  // Handle QR code generation
  const handleQr = async () => {
    if (!qrEventName) {
      alert("Please select an event first");
      return;
    }

    try {
      setQrLoading(true);
      
      // Build params object
      const params = {
        type: qrType,
        name: qrEventName,
      };

      console.log("Generating QR with params:", params);
      
      const response = await getEventQr(params);
      
      // Check if we got a valid response
      if (!response.data) {
        throw new Error("No data received from server");
      }
      
      // Get content type from response or use default
      const contentType = response.headers?.['content-type'] || 
                         response.headers?.['Content-Type'] ||
                         'image/png';
      
      // Create blob
      const blob = new Blob([response.data], { type: contentType });
      
      // Check blob size
      if (blob.size === 0) {
        throw new Error("Empty file received");
      }
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      
      // Try to get filename from response headers, or generate one
      const contentDisposition = response.headers?.['content-disposition'] || 
                               response.headers?.['Content-Disposition'];
      let filename = `qr_${qrType}_${qrEventName.replace(/\s+/g, '_')}.png`;
      
      if (contentDisposition) {
        const filenameMatch = contentDisposition.match(/filename="?(.+)"?/);
        if (filenameMatch) {
          filename = filenameMatch[1];
        }
      }
      
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      console.log("QR generation completed successfully");
      
    } catch (err) {
      console.error("QR generation failed:", err);
      
      // More specific error messages
      if (err.response) {
        if (err.response.status === 400) {
          alert("Bad request. The server didn't understand the request. Please check your parameters.");
        } else if (err.response.status === 404) {
          alert("QR generation endpoint not found. Please check the server configuration.");
        } else if (err.response.status === 500) {
          alert("Server error during QR generation. Please try again later.");
        } else {
          alert(`QR generation failed: ${err.response.status} ${err.response.statusText}`);
        }
      } else if (err.request) {
        alert("No response from server. Please check your connection.");
      } else {
        alert(`QR generation failed: ${err.message}`);
      }
    } finally {
      setQrLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    setLoading(false);
  }, [user]);

  if (loading)
    return <div className="text-center mt-10 text-lg">Loading...</div>;

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Welcome, {user?.first_name || "Event Office"}</h1>
        <nav>
          <button onClick={goHome} className="trips-btn ghost">
            Home
          </button>
          <button
            onClick={() => navigate("/getUserNotifications")}
            className="trips-btn ghost"
          >
            Notifications
          </button>
          <button onClick={handleLogout} className="trips-btn danger">
            Logout
          </button>
        </nav>
      </header>

      <main className="trips-list">
        <article
          className="trip-details"
          onClick={() => navigate("/conferences")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Conferences</h4>
          <p>Plan and oversee academic conferences.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/getAllWorkshops")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Workshops</h4>
          <p>Plan and oversee academic Workshops.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/Applications")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Applications</h4>
          <p>Plan and oversee bazaar Applications.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/gymSessions")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Create Gym Sessions</h4>
          <p>View and manage gym sessions.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/viewGymSessions")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Gym Sessions</h4>
          <p>Browse upcoming sessions, check capacity, and secure your spot.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/trips")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Trips</h4>
          <p>View and manage trips.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/bazaar")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Manage Bazaars</h4>
          <p>Create, edit, and oversee all bazaar events.</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/events")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Events</h4>
          <p>Browse all events</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/create-poll")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>Create Poll</h4>
          <p>Create a poll for vendors requesting booths during same durations</p>
        </article>

        <article
          className="trip-details"
          onClick={() => navigate("/polls")}
          role="button"
          tabIndex={0}
          style={{ textAlign: "center" }}
        >
          <h4>View Polls</h4>
          <p>View and manage polls</p>
        </article>
      </main>

      <div style={{ marginTop: 16, padding: "0 16px" }}>

        {/* XLSX Export Field */}
        <article className="trip-details" style={{ marginBottom: 20 }}>
          <h4>Export Registrations</h4>
          
          <div style={{ 
            display: "flex", 
            gap: 10, 
            alignItems: "flex-end", 
            flexWrap: "wrap",
            marginTop: 12
          }}>
            <div className="create" style={{ 
              flex: "0 0 auto",
              padding: 0,
              border: "none",
              background: "transparent",
              boxShadow: "none",
              margin: 0
            }}>
              <label>Event Type:</label>
              <select 
                value={exportType} 
                onChange={(e) => setExportType(e.target.value)}
              >
                <option value="bazaar">Bazaar</option>
                <option value="platform">Booth</option>
                <option value="trip">Trip</option>
                <option value="workshop">Workshop</option>
                <option value="gymSession">Gym Session</option>
              </select>
            </div>

            <button
              className="trips-btn primary"
              onClick={handleExport}
              disabled={exporting}
              style={{ marginBottom: "20px" }}
            >
              {exporting ? "Exporting…" : "Export XLSX"}
            </button>
          </div>
        </article>

        {/* QR Code Generator Field */}
        <article className="trip-details" style={{ marginBottom: 20, overflow: "visible" }}>
          <h4>Generate QR Codes</h4>
          
          <div className="create" style={{ 
            display: "flex", 
            gap: 16, 
            alignItems: "flex-end", 
            flexWrap: "wrap",
            marginTop: 12,
            padding: 0,
            border: "none",
            background: "transparent",
            boxShadow: "none"
          }}>
            <div style={{ flex: "0 0 auto", margin: 0 }}>
              <label style={{ marginBottom: "8px" }}>Type:</label>
              <select 
                value={qrType} 
                onChange={(e) => {
                  setQrType(e.target.value);
                  if (qrEventName.length >= 2) {
                    fetchQrSuggestions(qrEventName, e.target.value);
                  }
                }}
              >
                <option value="bazaar">Bazaar</option>
                <option value="platform">Booth</option>
              </select>
            </div>

            <div style={{ position: "relative", flex: "1 1 300px", minWidth: 250, margin: 0 }} ref={qrSuggestionsRef}>
              <label style={{ marginBottom: "8px" }}>Event Name:</label>
              <input
                type="text"
                placeholder="Search event by name..."
                value={qrEventName}
                onChange={(e) => handleQrNameChange(e.target.value)}
                onFocus={() => {
                  if (qrEventName.length >= 2 && qrSuggestions.length > 0) {
                    setShowQrSuggestions(true);
                  }
                }}
              />
              {showQrSuggestions && (
                <ul className="suggestions-dropdown" style={{
                  position: "absolute",
                  top: "100%",
                  left: 0,
                  right: 0,
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  maxHeight: 240,
                  overflowY: "auto",
                  zIndex: 1000,
                  margin: "4px 0 0 0",
                  padding: "4px",
                  listStyle: "none",
                  boxShadow: "var(--shadow)"
                }}>
                  {qrSuggestions.length > 0 ? (
                    qrSuggestions.map((suggestion) => (
                      <li
                        key={`${suggestion.eventType}-${suggestion.id}`}
                        onMouseDown={() => {
                          setQrEventName(suggestion.name);
                          setShowQrSuggestions(false);
                        }}
                        style={{
                          padding: "10px 12px",
                          borderRadius: 8,
                          cursor: "pointer",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          transition: "background 0.15s ease",
                          color: "var(--text)"
                        }}
                        onMouseEnter={(e) => e.target.style.background = "var(--card-hover)"}
                        onMouseLeave={(e) => e.target.style.background = "transparent"}
                      >
                        <div style={{ fontWeight: 500, fontSize: "14px" }}>{suggestion.name}</div>
                        <div style={{ 
                          fontSize: "12px", 
                          color: "var(--muted)",
                          background: "var(--panel)",
                          padding: "3px 8px",
                          borderRadius: 6,
                          fontWeight: 500
                        }}>
                          {suggestion.eventType}
                        </div>
                      </li>
                    ))
                  ) : (
                    <li style={{
                      padding: "12px",
                      color: 'var(--muted)',
                      fontStyle: 'italic',
                      textAlign: "center",
                      fontSize: "14px"
                    }}>
                      No events found
                    </li>
                  )}
                </ul>
              )}
            </div>

            <button
              className="trips-btn primary"
              onClick={handleQr}
              disabled={qrLoading || !qrEventName}
              style={{ marginBottom: "20px" }}
            >
              {qrLoading ? "Generating…" : "Generate QR Code"}
            </button>
          </div>
        </article>

        <h2>Promo Codes</h2>
        <ViewLoyalty />
      </div>
    </div>
  );
};

export default EventOfficeDashboard;