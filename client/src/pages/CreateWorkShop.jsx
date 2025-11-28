import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { createWorkShop, getAllProfessors } from "../api";
import "../css/CreateWorkShop.css";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth.js";

const CreateWorkShop = () => {
  const { user } = useAuth();
  const [professors, setProfessors] = useState([]);
  const [selectedProfessors, setSelectedProfessors] = useState([]);
  const [allowedRoles, setAllowedRoles] = useState([
    "Student",
    "Staff",
    "Professor",
    "TA",
  ]);
  const [formData, setFormData] = useState({
    name: "",
    location: "GUC Cairo",
    startDate: "",
    endDate: "",
    Description: "",
    agenda: "",
    faculty: "MET",
    budget: "",
    funding_source: "GUC",
    extraResources: "",
    capacity: "",
    price: "",
    regestirationDeadline: "",
  });

  const navigate = useNavigate();

  // Fetch professors
  useEffect(() => {
    if (!user) return;
    const fetchProfessors = async () => {
      try {
        const res = await getAllProfessors();
        setProfessors(res.data.professors || []);
      } catch (err) {
        console.error("Failed to fetch professors:", err);
      }
    };
    fetchProfessors();
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    navigate("/professor");
  };

  const handleProfessorSelect = (email) => {
    setSelectedProfessors((prev) =>
      prev.includes(email) ? prev.filter((p) => p !== email) : [...prev, email]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      // const record = await fetchByToken(token);
      const email = user.email;
      const data = {
        ...formData,
        professors: professors.filter((p) =>
          selectedProfessors.includes(p.email)
        ),
        allowedRoles,
        createdBy: email,
      };
      await createWorkShop(data);
      navigate("/professor");
    } catch (err) {
      console.error("Error creating workshop:", err);
      alert("Failed to create workshop.");
    }
  };

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>Create New Workshop</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
          <button className="trips-btn primary" type="submit" form="ws-form">
            Create
          </button>
        </nav>
      </header>

      <form id="ws-form" className="create" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Location</label>
          <select
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            required
          >
            <option>GUC Cairo</option>
            <option>GUC Berlin</option>
          </select>
        </div>

        <div className="form-row">
          <label>Start Date</label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Description</label>
          <textarea
            name="Description"
            value={formData.Description}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Agenda</label>
          <textarea
            name="agenda"
            value={formData.agenda}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Faculty</label>
          <select
            name="faculty"
            value={formData.faculty}
            onChange={handleInputChange}
            required
          >
            <option>MET</option>
            <option>DMET</option>
            <option>IET</option>
            <option>Mechatronics</option>
          </select>
        </div>

        <div className="form-row">
          <label>Professors</label>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              padding: "12px",
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: "8px",
              maxHeight: "300px",
              overflowY: "auto",
            }}
          >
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
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--card-hover)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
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
                      margin: 0,
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      flexWrap: "wrap",
                    }}
                  >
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
              <p style={{ color: "var(--muted)", margin: 0 }}>
                No professors found
              </p>
            )}
          </div>
        </div>

        <div className="form-row">
          <label>Budget ($)</label>
          <input
            type="number"
            name="budget"
            value={formData.budget}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Funding Source</label>
          <select
            name="funding_source"
            value={formData.funding_source}
            onChange={handleInputChange}
            required
          >
            <option>External</option>
            <option>GUC</option>
          </select>
        </div>

        <div className="form-row">
          <label>Extra Resources</label>
          <input
            type="text"
            name="extraResources"
            value={formData.extraResources}
            onChange={handleInputChange}
          />
        </div>

        <div className="form-row">
          <label>Capacity</label>
          <input
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleInputChange}
            required
          />
        </div>

        <div className="form-row">
          <label>Registration Price ($)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            required
          />
          {/* <label>Allowed Roles (who can register):</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
            {['Student', 'Staff', 'Professor', 'TA'].map(role => (
              <label key={role} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={allowedRoles.includes(role)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setAllowedRoles([...allowedRoles, role])
                    } else {
                      setAllowedRoles(allowedRoles.filter(r => r !== role))
                    }
                  }}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                />
                <span>{role}</span>
              </label>
            ))}
          </div> */}
        </div>

        <div className="form-row">
          <label>Registration Deadline</label>
          <input
            type="date"
            name="regestirationDeadline"
            value={formData.regestirationDeadline}
            onChange={handleInputChange}
            required
          />
        </div>
        <div className="trip-actions">
          <button
            onClick={handleCancel}
            type="button"
            className="trips-btn ghost"
          >
            Cancel
          </button>
          <button type="submit" className="trips-btn primary">
            Create Workshop
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateWorkShop;
