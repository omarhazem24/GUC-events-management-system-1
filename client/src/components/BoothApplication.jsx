import { useEffect, useMemo, useState } from "react";
import { applyPlatformBooth } from "../api";
import "../css/Bazaars.css";
import Platformimage from "../assets/Platform.png";

const getDefaultVendorId = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("user"));
    return stored?.vendor_id || stored?._id || stored?.id || "";
  } catch {
    return "";
  }
};

const BoothApplication = ({ vendorId, onClose, onSuccess }) => {
  const [name, setName] = useState("");
  const [vendor_id, setVendorId] = useState(vendorId ?? getDefaultVendorId());
  const [booth_size, setBoothSize] = useState("2x2");

  const [participants, setParticipants] = useState([{ name: "", email: "", idFile: null }]);
  const canAddParticipant = participants.length < 5;
  const canRemoveParticipant = participants.length > 1;

  const [start_date, setStartDate] = useState("");
  const [end_date, setEndDate] = useState("");
  const [setup_duration, setSetupDuration] = useState("");
  const [setup_location, setSetupLocation] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (vendorId && vendorId !== vendor_id) setVendorId(vendorId);
  }, [vendorId]);

  const names = useMemo(() => participants.map((p) => p.name.trim()).filter(Boolean), [participants]);
  const emails = useMemo(() => participants.map((p) => p.email.trim()).filter(Boolean), [participants]);

  const updateParticipant = (i, field, value) => {
    setParticipants((prev) => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  const addParticipant = () =>
    canAddParticipant && setParticipants((p) => [...p, { name: "", email: "", idFile: null }]);

  const removeParticipant = (i) =>
    canRemoveParticipant && setParticipants((p) => p.filter((_, idx) => idx !== i));

  const validate = () => {
    if (!name.trim()) return "Booth name is required.";
    if (!vendor_id) return "Vendor ID is required.";
    if (!booth_size) return "Booth size is required.";

    if (participants.length < 1 || participants.length > 5)
      return "You must list between 1 and 5 participants.";
    if (participants.some((p) => !p.name.trim() || !p.email.trim()))
      return "All names and emails are required.";
    const bad = participants.find((p) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()));
    if (bad) return "Please provide valid email addresses.";
    if (names.length !== emails.length) return "Names and emails must have the same count.";

    if (!start_date || !end_date) return "Start and end date/time are required.";
    if (new Date(end_date) < new Date(start_date)) return "End date/time must be after start date/time.";
    return null;
  };

  function addLocal(date, { minutes = 0 } = {}) {
    const d = new Date(date);
    d.setMinutes(d.getMinutes() + minutes);
    return d;
  }

  const applySetupDurationToSubmission = (submissionDate = new Date(), dur) => {
    const base = new Date(submissionDate);

    if (!dur || !dur.toString().trim()) {
      const start = base.toISOString();
      const end = addLocal(base, { minutes: 7 * 24 * 60 }).toISOString();
      return { start_date: start, end_date: end };
    }

    const sd = dur.toString().trim();
    const m = sd.match(/^(\d+(?:\.\d+)?)(?:\s*)(w|weeks?|d|days?|h|hours?|m|minutes?|mins?)$/i);
    if (!m) {
      const start = base.toISOString();
      const end = addLocal(base, { minutes: 7 * 24 * 60 }).toISOString();
      return { start_date: start, end_date: end };
    }

    const value = parseFloat(m[1]);
    const unit = m[2].toLowerCase();

    let minutesDelta;
    if (unit.startsWith("w")) minutesDelta = value * 7 * 24 * 60;
    else if (unit.startsWith("d")) minutesDelta = value * 24 * 60;
    else if (unit.startsWith("h")) minutesDelta = value * 60;
    else minutesDelta = value;

    const start = base;
    const end = addLocal(base, { minutes: minutesDelta });

    return { start_date: start.toISOString(), end_date: end.toISOString() };
  };

  useEffect(() => {
    try {
      const { start_date: s, end_date: e } = applySetupDurationToSubmission(new Date(), setup_duration);
      setStartDate(s);
      setEndDate(e);
    } catch {
      const fallbackStart = new Date().toISOString();
      const fallbackEnd = addLocal(new Date(), { minutes: 7 * 24 * 60 }).toISOString();
      setStartDate(fallbackStart);
      setEndDate(fallbackEnd);
    }
  }, [setup_duration]);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("name", name.trim());
      form.append("vendor_id", vendor_id);
      form.append("booth_size", booth_size);
      form.append("start_date", new Date(start_date).toISOString());
      form.append("end_date", new Date(end_date).toISOString());
      if (setup_duration.trim()) form.append("setup_duration", setup_duration.trim());
      if (setup_location.trim()) form.append("setup_location", setup_location.trim());

      names.forEach((n) => form.append("names[]", n));
      emails.forEach((em) => form.append("emails[]", em));

      participants.forEach((p) => {
        if (p.idFile) form.append("ids", p.idFile);
      });

      const { data } = await applyPlatformBooth(vendorId, form);
      onSuccess?.(data);
      onClose?.();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 409
          ? "You already submitted a platform booth request for this booth."
          : err.message);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const visuallyHidden = {
    position: "absolute",
    width: "1px",
    height: "1px",
    padding: 0,
    margin: "-1px",
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    border: 0,
  };

  return (
    <div className="bzr-modal-overlay" onClick={onClose} style={{ zIndex: 70 }}>
      <div
        className="booth-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Apply for platform booth"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bzr-modal-header">
          <h2>Platform Booth</h2>
          <button className="bzr-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>

        {error && <div className="bzr-alert">{error}</div>}

        <div className="booth-content-wrapper">
          <form className="bzr-form" onSubmit={submit}>
            <label className="bzr-field">
              <span>Booth name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Robotics Demo Booth"
              />
            </label>

            <label className="bzr-field">
              <span>Booth size</span>
              <select value={booth_size} onChange={(e) => setBoothSize(e.target.value)}>
                <option>2x2</option>
                <option>4x4</option>
              </select>
            </label>

            <div className="bzr-field">
              <span>Participants (1–5)</span>
              <div className="bzr-rows">
                {participants.map((p, i) => (
                  <div className="bzr-row" key={`p-${i}`}>
                    <input
                      type="text"
                      placeholder="Name"
                      value={p.name}
                      onChange={(e) => updateParticipant(i, "name", e.target.value)}
                    />
                    <input
                      type="email"
                      placeholder="Email"
                      value={p.email}
                      onChange={(e) => updateParticipant(i, "email", e.target.value)}
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => updateParticipant(i, "idFile", e.target.files?.[0] ?? null)}
                    />
                    <div className="bzr-row-actions">
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={() => removeParticipant(i)}
                        disabled={!canRemoveParticipant}
                        title="Remove participant"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        className="btn secondary"
                        onClick={addParticipant}
                        disabled={!canAddParticipant}
                        title="Add participant"
                      >
                        ＋
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bzr-field">
              <span>Schedule</span>
              <div className="bzr-rows">
                <div className="bzr-row" style={{ gridTemplateColumns: "1fr 1fr" }}>
                  <input
                    type="text"
                    placeholder="Setup duration (e.g., 60m)"
                    value={setup_duration}
                    onChange={(e) => setSetupDuration(e.target.value)}
                  />
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "0 8px", border: "1px solid #e0e0e0", borderRadius: 4, background: setup_location ? "#f0f8ff" : "transparent" }}>
                    <span style={{ fontSize: 14, fontWeight: 500, opacity: 0.7 }}>Location:</span>
                    <span style={{ fontSize: 16, fontWeight: 600, color: setup_location ? "#2196F3" : "#999" }}>
                      {setup_location || "Not selected"}
                    </span>
                  </div>
                </div>
              </div>
              <div style={{ marginTop: 8 }}>
                <small style={{ opacity: 0.7 }}>Click on the map below to select a location (A, B, C, or D)</small>
              </div>
            </div>

            <div className="bzr-actions">
              <button type="button" className="btn secondary" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="bzr-btn primary" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit platform request"}
              </button>
            </div>
          </form>

          <div style={{ position: "relative", display: "inline-block" }}>
            <div style={{ position: "relative", display: "inline-block" }}>
              <img 
                src={Platformimage} 
                className="platform-image" 
                alt="Platform Map - Click A, B, C, or D to select location" 
                style={{ 
                  display: "block",
                  maxWidth: "100%",
                  height: "auto",
                  userSelect: "none",
                  pointerEvents: "none"
                }}
              />
              {["A", "B", "C", "D"].map((location) => {
                const positions = {
                  A: { top: "25%", left: "32%", width: "10%", height: "10%" },
                  D: { top: "25%", right: "32%", width: "10%", height: "10%" },
                  B: { bottom: "36%", left: "32%", width: "10%", height: "10%" },
                  C: { bottom: "36%", right: "32%", width: "10%", height: "10%" }
                };
                const pos = positions[location];
                const isSelected = setup_location === location;
                
                return (
                  <div
                    key={location}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select location ${location}`}
                    onClick={() => setSetupLocation(location)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSetupLocation(location); }}
                    style={{
                      position: "absolute",
                      ...pos,
                      cursor: "pointer",
                      border: isSelected ? "3px solid #2196F3" : "2px dashed transparent",
                      borderRadius: 8,
                      background: isSelected ? "rgba(33, 150, 243, 0.15)" : "rgba(255, 255, 255, 0.05)",
                      transition: "all 0.2s ease",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: isSelected ? 32 : 24,
                      fontWeight: "bold",
                      color: isSelected ? "#2196F3" : "#666",
                      boxShadow: isSelected ? "0 0 15px rgba(33, 150, 243, 0.5)" : "none",
                      outline: "none"
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = "rgba(33, 150, 243, 0.1)";
                        e.currentTarget.style.border = "2px dashed #2196F3";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)";
                        e.currentTarget.style.border = "2px dashed transparent";
                      }
                    }}
                    title={`Click to select location ${location}`}
                  >
                    <span style={visuallyHidden}>{location}</span>
                    {isSelected && (
                      <span style={{ marginLeft: 8, fontSize: 16 }}>✓</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BoothApplication;
