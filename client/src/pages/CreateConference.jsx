import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createConference, getConference, updateConference } from "../api.js";
import "../css/Trips.css";
import useAuth from "../hooks/useAuth.js";

export default function ConferenceForm() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [allowedRoles, setAllowedRoles] = useState([
    "Student",
    "Staff",
    "Professor",
    "TA",
  ]);
  const [formData, setFormData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",
    shortDescription: "",
    fullAgenda: "",
    websiteLink: "",
    budget: "",
    fundingSource: "GUC",
    extraResources: "",
  });

  useEffect(() => {
    if (!user) return;
    if (id) {
      getConference(id).then((res) => {
        setFormData(res.data.conference);
        if (res.data.conference.allowedRoles) {
          setAllowedRoles(res.data.conference.allowedRoles);
        }
      });
    }
  }, [id, user]);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const dataToSend = { ...formData, allowedRoles };
    if (id) {
      await updateConference(id, dataToSend);
    } else {
      await createConference(dataToSend);
    }
    navigate("/conferences");
  }

  return (
    <div className="trips">
      <header className="trips-header">
        <h1>{id ? "Edit Conference" : "Create Conference"}</h1>
        <nav>
          <button className="trips-btn ghost" onClick={() => navigate(-1)}>
            Back
          </button>
          <button className="trips-btn primary" type="submit" form="conf-form">
            {id ? "Update" : "Create"}
          </button>
        </nav>
      </header>
      <form id="conf-form" onSubmit={handleSubmit} className="create">
        <input
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Conference Name"
          required
        />
        <div className="date-group">
          <label>Start Date</label>
          <input
            type="date"
            name="startDate"
            value={formData.startDate?.split("T")[0] || ""}
            onChange={handleChange}
          />
          <label>Start Time</label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime || ""}
            onChange={handleChange}
          />
        </div>
        <div className="date-group">
          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate?.split("T")[0] || ""}
            onChange={handleChange}
          />
          <label>End Time</label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime || ""}
            onChange={handleChange}
          />
        </div>
        <textarea
          name="shortDescription"
          value={formData.shortDescription}
          onChange={handleChange}
          placeholder="Short Description"
        />
        <textarea
          name="fullAgenda"
          value={formData.fullAgenda}
          onChange={handleChange}
          placeholder="Full Agenda"
        />
        <input
          name="websiteLink"
          value={formData.websiteLink}
          onChange={handleChange}
          placeholder="Conference Website"
        />
        <input
          type="number"
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          placeholder="Budget"
        />
        <select
          name="fundingSource"
          value={formData.fundingSource}
          onChange={handleChange}
        >
          <option value="GUC">GUC</option>
          <option value="External">External</option>
        </select>
        <input
          name="extraResources"
          value={formData.extraResources}
          onChange={handleChange}
          placeholder="Extra Resources"
        />

        {/* <label>Allowed Roles (who can register):</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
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

        <div className="trip-actions">
          <button
            type="button"
            className="trips-btn ghost"
            onClick={() => navigate("/conferences")}
          >
            Cancel
          </button>
          <button type="submit" className="trips-btn primary">
            {id ? "Update" : "Create"}
          </button>
        </div>
      </form>
    </div>
  );
}
