import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createConference, getConference, updateConference } from "../api.js";

export default function ConferenceForm() {
  const { id } = useParams();
  const navigate = useNavigate();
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
    if (id) {
      getConference(id).then((res) => setFormData(res.data.conference));
    }
  }, [id]);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (id) {
      await updateConference(id, formData);
    } else {
      await createConference(formData);
    }
    navigate("/conferences");
  }

  return (
    <div className="conference-page">
      <header className="conference-header">
        <h1>{id ? "Edit Conference" : "Create Conference"}</h1>
        <button 
            className="submit-button"
            onClick={() => navigate(-1)}
          >
            ← Back
          </button>
      </header>
      <form onSubmit={handleSubmit} className="conference-form">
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
        <button type="submit" className="submit-button">
          {id ? "Update" : "Create"}
        </button>
        <button
          type="button"
          className="cancel-button"
          onClick={() => navigate("/conferences")}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}
