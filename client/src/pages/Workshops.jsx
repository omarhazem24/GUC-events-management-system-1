import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  acceptWorkshop,
  deleteWorkShop,
  getAllWorkshops,
  rejectWorkshop,
  requestWorkshopEdits,
} from "../api";
import "../css/Trips.css";
import "../css/Workshops.css";
import useAuth from "../hooks/useAuth.js";

const GetAllWorkshops = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editRequestVisible, setEditRequestVisible] = useState(null);
  const [editText, setEditText] = useState("");
  const [editAllowedRoles, setEditAllowedRoles] = useState([]);

  useEffect(() => {
    if(!user) return;

    const fetchData = async () => {
      try {
        const data = await getAllWorkshops();
        // console.log(data.data);
        // FIX: handle both possible response shapes
        const array = Array.isArray(data)
          ? data
          : data.data.workShops || data.workshops || [];
        setWorkshops(array);
      } catch (err) {
        console.error("Error fetching workshops:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleAccept = async (id) => {
    await acceptWorkshop(id);
    setWorkshops((prev) =>
      prev.map((w) => (w._id === id ? { ...w, status: "Published" } : w))
    );
    navigate("/getAllWorkshops");
  };

  const handleReject = async (id) => {
    await rejectWorkshop(id);
    setWorkshops((prev) =>
      prev.map((w) => (w._id === id ? { ...w, status: "Rejected" } : w))
    );
    navigate("/getAllWorkshops");
  };

  const handleRequestEdits = async (id) => {
    const payload = { editRequest: editText };
    if (editAllowedRoles.length > 0) {
      payload.allowedRoles = editAllowedRoles;
    }
    await requestWorkshopEdits(id, payload);
    setWorkshops((prev) =>
      prev.map((w) =>
        w._id === id
          ? { ...w, status: "Needs Edits", editRequest: editText, allowedRoles: editAllowedRoles.length > 0 ? editAllowedRoles : w.allowedRoles }
          : w
      )
    );
    setEditRequestVisible(null);
    setEditText("");
    setEditAllowedRoles([]);
    navigate("/getAllWorkshops");
  };
  
  const openEditRequest = (workshop) => {
    setEditRequestVisible(workshop._id);
    setEditText("");
    // Initialize with current allowedRoles or default
    setEditAllowedRoles(workshop.allowedRoles || ['Student', 'Staff', 'Professor', 'TA']);
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this workshop? This action cannot be undone."
    );
    
    if (confirmed) {
      try {
        await deleteWorkShop(id);
        setWorkshops((prev) => prev.filter((w) => w._id !== id));
        alert("Workshop deleted successfully!");
      } catch (error) {
        console.error("Error deleting workshop:", error);
        alert("Failed to delete workshop. Please try again.");
      }
    }
  };

  if (loading) return <div className="trips-alert">Loading workshops...</div>;

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Workshops</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>Back</button>
        </nav>
      </header>

      {workshops.length === 0 ? (
        <div className="trips-empty">
          <h3>No workshops found</h3>
          <p>Workshops that are submitted will appear here.</p>
        </div>
      ) : (
        <section className="trips-list">
          {workshops.map((workshop) => (
            <article className="trip-details" key={workshop._id}>
              <h4 style={{ margin: 0 }}>{workshop.name}</h4>
              <p><strong>Location:</strong> {workshop.location}</p>
              <p><strong>Faculty:</strong> {workshop.faculty}</p>
              <p><strong>Registration Price:</strong> {workshop.price}</p>
              <p><strong>Start:</strong> {new Date(workshop.startDate).toLocaleDateString()}</p>
              <p><strong>End:</strong> {new Date(workshop.endDate).toLocaleDateString()}</p>
              <p>
                <strong>Status:</strong>{" "}
                <span className={`bzr-status ${(
                  (workshop.status || "").toLowerCase() === "published"
                    ? "approved"
                    : (workshop.status || "").toLowerCase()
                )}`}>
                  {workshop.status}
                </span>
              </p>
              <p><strong>Description:</strong> {workshop.Description}</p>
              <p><strong>Attendees:</strong> {workshop.attendees ? workshop.attendees.length : 0} / {workshop.capacity}</p>
              {workshop.allowedRoles && workshop.allowedRoles.length > 0 && (
                <p><strong>Allowed Roles:</strong> 
                  <span style={{ 
                    marginLeft: '8px',
                    padding: '4px 8px',
                    background: 'var(--accent)',
                    color: 'white',
                    borderRadius: '6px',
                    fontSize: '0.85em',
                    fontWeight: '500'
                  }}>
                    {workshop.allowedRoles.join(', ')}
                  </span>
                </p>
              )}

              {workshop.status === "Published" && (!workshop.attendees || workshop.attendees.length === 0) && (
                <div className="trip-actions">
                  <button className="trips-btn danger" onClick={() => handleDelete(workshop._id)}>Delete</button>
                </div>
              )}

              {workshop.status === "Pending" && (
                <div className="trip-actions">
                  <button className="trips-btn success" onClick={() => handleAccept(workshop._id)}>Accept</button>
                  <button className="trips-btn danger" onClick={() => handleReject(workshop._id)}>Reject</button>
                  <button className="trips-btn" onClick={() => editRequestVisible === workshop._id ? setEditRequestVisible(null) : openEditRequest(workshop)}>Request Edits</button>
                </div>
              )}

              {editRequestVisible === workshop._id && (
                <div className="create" style={{ marginTop: 12 }}>
                  <label>Edit Request Message:</label>
                  <textarea
                    placeholder="Enter your edit request..."
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  
                  <label style={{ marginTop: 12 }}>Restrict to Allowed Roles:</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
                    {['Student', 'Staff', 'Professor', 'TA'].map(role => (
                      <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={editAllowedRoles.includes(role)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setEditAllowedRoles([...editAllowedRoles, role])
                            } else {
                              setEditAllowedRoles(editAllowedRoles.filter(r => r !== role))
                            }
                          }}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                        />
                        <span>{role}</span>
                      </label>
                    ))}
                  </div>
                  
                  <div className="trip-actions">
                    <button className="trips-btn ghost" onClick={() => { setEditRequestVisible(null); setEditText(""); setEditAllowedRoles([]); }}>Cancel</button>
                    <button className="trips-btn primary" onClick={() => handleRequestEdits(workshop._id)}>Submit Request</button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
};

export default GetAllWorkshops;
