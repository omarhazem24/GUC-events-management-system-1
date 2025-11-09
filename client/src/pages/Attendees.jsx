import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getWorkShop } from "../api.js";
import "../css/Attendees.css";

const Attendees = () => {
  const { workshop_id } = useParams();
  const [attendees, setAttendees] = useState([]);
  const [workshopName, setWorkshopName] = useState("");
  const [workshop, setWorkshop] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAttendees = async () => {
      try {
        const res = await getWorkShop(workshop_id);
        setWorkshop(res.data.workShop);
        setAttendees(res.data.workShop.attendees || []);
        setWorkshopName(res.data.workShop.name || "Workshop");
      } catch (err) {
        console.error("Error fetching attendees:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendees();
  }, [workshop_id]);

  if (loading) {
    return <div className="loading">Loading attendees...</div>;
  }

  return (
    <div className="attendees-page">
      <header className="attendees-header">
        <h1>{workshopName} — Attendees</h1>
        <button className="trips-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </header>

      {/* Show registered count */}
      <div className="attendees-count">
        <h3>
          Registered: {attendees.length} / {workshop.capacity || 0}
        </h3>
      </div>

      {attendees.length === 0 ? (
        <p className="no-attendees">No attendees found for this workshop.</p>
      ) : (
        <table className="attendees-table">
          <thead>
            <tr>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {attendees.map((a, idx) => (
              <tr key={idx}>
                <td>{a.first_name || "-"}</td>
                <td>{a.last_name || "-"}</td>
                <td>{a.email || "-"}</td>
                <td>{a.role || "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Attendees;
