import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAllProfessors, getWorkShop, updateWorkShop } from "../api";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth.js";

function WorkshopDetails() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [workshop, setWorkshop] = useState(null);
  const [message, setMessage] = useState("");
  const [professors, setProfessors] = useState([]);
  const [selectedProfessors, setSelectedProfessors] = useState([]);

  useEffect(() => {
    if(!user) return;

    const fetchData = async () => {
      try {
        const [workshopRes, professorsRes] = await Promise.all([
          getWorkShop(id),
          getAllProfessors(),
        ]);

        const fetchedWorkshop = workshopRes.data.workShop;
        setWorkshop(fetchedWorkshop);

        const allProfs = professorsRes.data.professors || [];
        setProfessors(allProfs);

        // Preselect the existing professors
        if (
          fetchedWorkshop.professors &&
          Array.isArray(fetchedWorkshop.professors)
        ) {
          setSelectedProfessors(fetchedWorkshop.professors.map((p) => p.email));
        }
      } catch (err) {
        console.error(err);
        setMessage("Failed to load workshop.");
      }
    };
    fetchData();
  }, [id, user]);

  const handleProfessorSelect = (email) => {
    setSelectedProfessors((prev) =>
      prev.includes(email) ? prev.filter((p) => p !== email) : [...prev, email]
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setWorkshop((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    try {
      const data = {
        ...workshop,
        professors: professors.filter((p) =>
          selectedProfessors.includes(p.email)
        ),
      };
      await updateWorkShop(id, data);
      setMessage("Workshop updated successfully!");
    } catch (err) {
      console.error(err);
      setMessage("Failed to update workshop.");
    }
  };

  if (!workshop) return <p style={{ color: "var(--text)", textAlign: "center", marginTop: 20 }}>Loading...</p>;

  return (
    <div className="trips">
      <header className="trips-header">
        <div className="trips-title">
          <h1>Edit Workshop</h1>
        </div>
        <div className="trips-actions">
          <button onClick={() => navigate(-1)} className="trips-btn ghost">
            ← Back
          </button>
        </div>
      </header>

      <div className="create" style={{ marginTop: 16 }}>
        <div className="form-row">
          <label>Name:</label>
          <input
            type="text"
            name="name"
            value={workshop.name}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Location:</label>
          <select
            name="location"
            value={workshop.location}
            onChange={handleChange}
          >
            <option value="GUC Cairo">GUC Cairo</option>
            <option value="GUC Berlin">GUC Berlin</option>
          </select>
        </div>

        <div className="form-row">
          <label>Start Date:</label>
          <input
            type="date"
            name="startDate"
            value={workshop.startDate?.slice(0, 10)}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>End Date:</label>
          <input
            type="date"
            name="endDate"
            value={workshop.endDate?.slice(0, 10)}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Description:</label>
          <textarea
            name="Description"
            value={workshop.Description}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Agenda:</label>
          <textarea
            name="agenda"
            value={workshop.agenda}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Faculty:</label>
          <select
            name="faculty"
            value={workshop.faculty}
            onChange={handleChange}
          >
            <option value="MET">MET</option>
            <option value="DMET">DMET</option>
            <option value="IET">IET</option>
            <option value="Mechatronics">Mechatronics</option>
          </select>
        </div>

        <div className="form-row">
          <label>Professors:</label>
          <div style={{ 
            display: "flex", 
            flexDirection: "column", 
            gap: 12, 
            padding: "12px",
            background: "var(--panel)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
            maxHeight: "300px",
            overflowY: "auto"
          }}>
            {professors.length > 0 ? (
              professors.map((prof) => (
                <label 
                  key={prof._id} 
                  style={{ 
                    display: "flex", 
                    alignItems: "center", 
                    gap: 10, 
                    color: "var(--text)",
                    cursor: "pointer",
                    padding: "8px",
                    borderRadius: "6px",
                    transition: "background 0.15s ease"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--card-hover)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <input
                    type="checkbox"
                    checked={selectedProfessors.includes(prof.email)}
                    onChange={() => handleProfessorSelect(prof.email)}
                    style={{ 
                      width: "18px", 
                      height: "18px", 
                      cursor: "pointer",
                      accentColor: "var(--accent)",
                      flexShrink: 0,
                      margin: 0
                    }}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 500 }}>
                      {prof.first_name} {prof.last_name}
                    </span>
                    <span style={{ color: "var(--muted)", fontSize: "14px" }}>
                      ({prof.email})
                    </span>
                  </div>
                </label>
              ))
            ) : (
              <p style={{ color: "var(--muted)", margin: 0 }}>No professors found</p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label>Budget:</label>
          <input
            type="number"
            name="budget"
            value={workshop.budget}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Funding Source:</label>
          <select
            name="funding_source"
            value={workshop.funding_source}
            onChange={handleChange}
          >
            <option value="GUC">GUC</option>
            <option value="External">External</option>
          </select>
        </div>

        <div className="form-row">
          <label>Extra Resources:</label>
          <input
            type="text"
            name="extraResources"
            value={workshop.extraResources || ""}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Capacity:</label>
          <input
            type="number"
            name="capacity"
            value={workshop.capacity}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Registration Price</label>
          <input
            type="number"
            name="price"
            value={workshop.price}
            onChange={handleChange}
          />
        </div>

        <div className="form-row">
          <label>Registration Deadline:</label>
          <input
            type="date"
            name="regestirationDeadline"
            value={workshop.regestirationDeadline?.slice(0, 10)}
            onChange={handleChange}
          />
        </div>

        <button type="button" className="trips-btn primary" onClick={handleSave} style={{ marginTop: 12 }}>
          Save Changes
        </button>

        {message && <p style={{ marginTop: 12, color: message.includes("success") ? "var(--accent)" : "var(--danger)" }}>{message}</p>}
      </div>
    </div>
  );
}

export default WorkshopDetails;
