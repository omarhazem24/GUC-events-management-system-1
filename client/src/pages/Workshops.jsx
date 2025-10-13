import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  acceptWorkshop,
  deleteWorkShop,
  getAllWorkshops,
  rejectWorkshop,
  requestWorkshopEdits,
} from "../api";
import "../css/Workshops.css";

const GetAllWorkshops = () => {
  const navigate = useNavigate();
  const [workshops, setWorkshops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editRequestVisible, setEditRequestVisible] = useState(null);
  const [editText, setEditText] = useState("");

  useEffect(() => {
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
  }, []);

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

  if (loading) return <div className="loading-text">Loading workshops...</div>;

  return (
    <div className="workshop-page">
      <header className="workshops-header2">
        <h1>🎓 Workshops</h1>
        <button className="create-btn" onClick={() => navigate(-1)}>
          Back
        </button>
      </header>

      <div className="workshop-list">
        {workshops.length === 0 ? (
          <p>No workshops found.</p>
        ) : (
          workshops.map((workshop) => (
            <div className="workshop-card" key={workshop._id}>
              <h2>{workshop.name}</h2>
              <p>
                <strong>Location:</strong> {workshop.location}
              </p>
              <p>
                <strong>Faculty:</strong> {workshop.faculty}
              </p>
              <p>
                <strong>Start:</strong>{" "}
                {new Date(workshop.startDate).toLocaleDateString()}
              </p>
              <p>
                <strong>End:</strong>{" "}
                {new Date(workshop.endDate).toLocaleDateString()}
              </p>
              <p>
                <strong>Status:</strong>{" "}
                <span className={`status ${workshop.status.toLowerCase()}`}>
                  {workshop.status}
                </span>
              </p>
              <p>
                <strong>Description:</strong> {workshop.Description}
              </p>
              <p>
                <strong>Attendees:</strong> {workshop.attendees ? workshop.attendees.length : 0} / {workshop.capacity}
              </p>

              {workshop.status === "Published" && (!workshop.attendees || workshop.attendees.length === 0) && (
                <div className="card-buttons">
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(workshop._id)}
                  >
                    Delete Workshop
                  </button>
                </div>
              )}

              {workshop.status === "Pending" && (
                <div className="card-buttons">
                  <button
                    className="accept-btn"
                    onClick={() => handleAccept(workshop._id)}
                  >
                    Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => handleReject(workshop._id)}
                  >
                    Reject
                  </button>
                  <button
                    className="edit-btn"
                    onClick={() =>
                      setEditRequestVisible(
                        editRequestVisible === workshop._id
                          ? null
                          : workshop._id
                      )
                    }
                  >
                    Request Edits
                  </button>
                </div>
              )}

              {editRequestVisible === workshop._id && (
                <div className="edit-request-area">
                  <textarea
                    placeholder="Enter your edit request..."
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                  <button
                    className="submit-edit-btn"
                    onClick={() => handleRequestEdits(workshop._id)}
                  >
                    Submit Request
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default GetAllWorkshops;
