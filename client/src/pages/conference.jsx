import { useEffect, useState } from "react";
import {getConference, createConference, getConferences, updateConference} from "../api.js";
import { useNavigate } from "react-router-dom";

import "../css/conference.css";

export default function Conference() {
  const [conferences, setConferences] = useState([]);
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
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {

    const fetchConferences = async () => {
      try {
        const res = await getConferences();
        setConferences(res.data.conferences);
        console.log(res.data);
      } catch (err) {
        setMessage(err.response?.data?.message || "Error fetching users");
      }
    };

    fetchConferences();
  }, []);

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    console.log("before");
    console.log(JSON.stringify(formData));
    const body_data = {...formData}
    const res = await createConference(body_data);
    console.log("after");

  
    setConferences([...conferences, res.data.conference]);
    setFormData({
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
    navigate("/");
  }

  async function handleUpdate(e) {
    e.preventDefault();
    if (!selected) return alert("⚠️ Select a conference to edit.");
    const res = await updateConference(JSON.stringify(formData));
    const data = await res.json();

    if (res.ok) {
      alert("✅ Conference updated successfully!");
      setConferences(
        conferences.map((c) => (c._id === selected._id ? data.conference : c))
      );
      setSelected(null);
      setFormData({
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
    } else {
      alert(data.message || "Update failed.");
    }
  }

  function handleSelect(conf) {
    setSelected(conf);
    setFormData({
      name: conf.name,
      startDate: conf.startDate?.split("T")[0] || "",
      endDate: conf.endDate?.split("T")[0] || "",
      startTime: conf.startTime,
      endTime: conf.endTime,
      shortDescription: conf.shortDescription,
      fullAgenda: conf.fullAgenda,
      websiteLink: conf.websiteLink,
      budget: conf.budget,
      fundingSource: conf.fundingSource,
      extraResources: conf.extraResources || "",
    });
  }

  return (
    <div className="conference-container">
      <h1>🎓 Conference Management</h1>

      <form
        onSubmit={selected ? handleUpdate : handleSubmit}
        className="conference-form"
      >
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
            value={formData.startDate}
            onChange={handleChange}
            required
          />
          <label>Start Time</label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="date-group">
          <label>End Date</label>
          <input
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            required
          />
          <label>End Time</label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
          />
        </div>

        <textarea
          name="shortDescription"
          value={formData.shortDescription}
          onChange={handleChange}
          placeholder="Short Description"
          required
        ></textarea>

        <textarea
          name="fullAgenda"
          value={formData.fullAgenda}
          onChange={handleChange}
          placeholder="Full Agenda"
          required
        ></textarea>

        <input
          name="websiteLink"
          value={formData.websiteLink}
          onChange={handleChange}
          placeholder="Conference Website Link"
          required
        />
        <input
          type="number"
          name="budget"
          value={formData.budget}
          onChange={handleChange}
          placeholder="Required Budget"
          required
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
          placeholder="Extra Resources (optional)"
        />
        <button type="submit">
          {selected ? "Update Conference" : "Create Conference"}
        </button>
      </form>

      <div className="conference-list">
        <h2>📋 All Conferences</h2>
        {conferences.length === 0 && <p>No conferences found.</p>}
        {conferences.map((conf) => (
          <div key={conf._id} className="conference-card">
            <h3>{conf.name}</h3>
            <p>{conf.shortDescription}</p>
            <p>
              <b>Date:</b> {new Date(conf.startDate).toLocaleDateString()} -{" "}
              {new Date(conf.endDate).toLocaleDateString()}
            </p>
            <p>
              <b>Time:</b> {conf.startTime} - {conf.endTime}
            </p>
            <a
              href={conf.websiteLink}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit Website
            </a>
            <button onClick={() => handleSelect(conf)}>✏️ Edit</button>
          </div>
        ))}
      </div>
    </div>
  );
}
