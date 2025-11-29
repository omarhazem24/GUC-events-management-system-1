import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getWorkShop } from "../api.js";
import "../css/Trips.css";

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
    <div className="trips">
      <header className="trips-header">
        <div className="trips-title">
          <h1>{workshopName} — Attendees</h1>
          <p className="trips-sub">
            Registered: {attendees.length} / {workshop.capacity || 0}
          </p>
        </div>
        <div className="trips-actions">
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>
            ← Back
          </button>
        </div>
      </header>

      {attendees.length === 0 ? (
        <p style={{ textAlign: "center", color: "var(--muted)", marginTop: 20 }}>
          No attendees found for this workshop.
        </p>
      ) : (
        <div style={{ marginTop: 16, padding: "0 16px" }}>
          <article className="trip-details" style={{ maxWidth: "100%", width: "100%" }}>
            <div style={{ overflowX: "auto" }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse",
                color: "var(--text)"
              }}>
                <thead>
                  <tr style={{ borderBottom: "2px solid var(--border)" }}>
                    <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>First Name</th>
                    <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>Last Name</th>
                    <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>Email</th>
                    <th style={{ padding: "12px", textAlign: "left", fontWeight: 600 }}>Role</th>
                  </tr>
                </thead>
                <tbody>
                  {attendees.map((a, idx) => (
                    <tr key={idx} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "12px" }}>{a.first_name || "-"}</td>
                      <td style={{ padding: "12px" }}>{a.last_name || "-"}</td>
                      <td style={{ padding: "12px", color: "var(--muted)" }}>{a.email || "-"}</td>
                      <td style={{ padding: "12px" }}>{a.role || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

export default Attendees;
