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

  useEffect(() => {
    if(!user) return;
    if(!["Events Office"].includes(user.role)){
      navigate("/");
      return;
    }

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
    await requestWorkshopEdits(id, { editRequest: editText });
    setWorkshops((prev) =>
      prev.map((w) =>
        w._id === id
          ? { ...w, status: "Needs Edits", editRequest: editText }
          : w
      )
    );
    setEditRequestVisible(null);
    setEditText("");
    navigate("/getAllWorkshops");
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

              {workshop.status === "Published" && (!workshop.attendees || workshop.attendees.length === 0) && (
                <div className="trip-actions">
                  <button className="trips-btn danger" onClick={() => handleDelete(workshop._id)}>Delete</button>
                </div>
              )}

              {workshop.status === "Pending" && (
                <div className="trip-actions">
                  <button className="trips-btn success" onClick={() => handleAccept(workshop._id)}>Accept</button>
                  <button className="trips-btn danger" onClick={() => handleReject(workshop._id)}>Reject</button>
                  <button className="trips-btn" onClick={() => setEditRequestVisible(editRequestVisible === workshop._id ? null : workshop._id)}>Request Edits</button>
                </div>
              )}

              {editRequestVisible === workshop._id && (
                <div className="create" style={{ marginTop: 12 }}>
                  <textarea
                    placeholder="Enter your edit request..."
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <div className="trip-actions">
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
