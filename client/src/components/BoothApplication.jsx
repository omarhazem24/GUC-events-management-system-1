import { useEffect, useMemo, useState } from "react";
import { applyPlatformBooth } from "../api"; 
import "../css/Bazaars.css";

const getDefaultVendorId = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("user"));
    return stored?.vendor_id || stored?._id || stored?.id || "";
  } catch { return ""; }
};

const BoothApplication = ({ vendorId, onClose, onSuccess }) => {
  const [name, setName] = useState("");                    
  const [vendor_id, setVendorId] = useState(vendorId ?? getDefaultVendorId());
  const [booth_size, setBoothSize] = useState("Small");

  const [participants, setParticipants] = useState([{ name: "", email: "" }]);
  const canAddParticipant = participants.length < 5;
  const canRemoveParticipant = participants.length > 1;

  const [start_date, setStartDate] = useState("");         
  const [end_date, setEndDate] = useState("");              
  const [setup_duration, setSetupDuration] = useState("");   
  const [setup_location, setSetupLocation] = useState("");   

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("BoothApplication VendorID:", vendorId);
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    if (vendorId && vendorId !== vendor_id) setVendorId(vendorId);
    console.log("BoothApplication vendorId prop changed:", vendorId);
  }, [vendorId]);

  const names = useMemo(() => participants.map(p => p.name.trim()), [participants]);
  const emails = useMemo(() => participants.map(p => p.email.trim()), [participants]);

  const updateParticipant = (i, field, value) => {
    setParticipants(prev => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };
  const addParticipant = () =>
    canAddParticipant && setParticipants(p => [...p, { name: "", email: "" }]);
  const removeParticipant = (i) =>
    canRemoveParticipant && setParticipants(p => p.filter((_, idx) => idx !== i));

  const validate = () => {
    if (!name.trim()) return "Booth name is required.";
    if (!vendor_id) return "Vendor ID is required.";
    if (!booth_size) return "Booth size is required.";

    if (participants.length < 1 || participants.length > 5)
      return "You must list between 1 and 5 participants.";
    if (participants.some(p => !p.name.trim() || !p.email.trim()))
      return "All names and emails are required.";
    const bad = participants.find(p => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()));
    if (bad) return "Please provide valid email addresses.";
    if (names.length !== emails.length)
      return "Names and emails must have the same count.";

    if (!start_date || !end_date) return "Start and end date/time are required.";
    if (new Date(end_date) < new Date(start_date))
      return "End date/time must be after start date/time.";

    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const msg = validate();
    if (msg) { setError(msg); return; }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        vendor_id,
        booth_size,
        names,                   
        emails,                      
        start_date: new Date(start_date).toISOString(),
        end_date: new Date(end_date).toISOString(),
        setup_duration: setup_duration.trim() || undefined,
        setup_location: setup_location.trim() || undefined,
      };

      const { data } = await applyPlatformBooth(vendorId, payload);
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

  return (
    <div className="bzr-modal-overlay" onClick={onClose} style={{ zIndex: 70 }}>
      <div
        className="bzr-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Apply for platform booth"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bzr-modal-header">
          <h2>Platform Booth</h2>
          <button className="bzr-close" onClick={onClose} aria-label="Close">×</button>
        </header>

        {error && <div className="bzr-alert">{error}</div>}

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
            <span>Vendor ID</span>
            <input
              type="text"
              required
              value={vendor_id}
              onChange={(e) => setVendorId(e.target.value)}
              placeholder="Your vendor ID"
              readOnly={true}
            />
          </label>

          <label className="bzr-field">
            <span>Booth size</span>
            <select value={booth_size} onChange={(e) => setBoothSize(e.target.value)}>
              <option>Small</option>
              <option>Medium</option>
              <option>Large</option>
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
                  <div className="bzr-row-actions">
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => removeParticipant(i)}
                      disabled={!canRemoveParticipant}
                      title="Remove participant"
                    >−</button>
                    <button
                      type="button"
                      className="btn"
                      onClick={addParticipant}
                      disabled={!canAddParticipant}
                      title="Add participant"
                    >＋</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bzr-field">
            <span>Schedule</span>
            <div className="bzr-rows">
              <div className="bzr-row" style={{ gridTemplateColumns: "1fr 1fr 1fr 1fr" }}>
                <input
                  type="datetime-local"
                  value={start_date}
                  onChange={(e) => setStartDate(e.target.value)}
                  title="Start date/time"
                />
                <input
                  type="datetime-local"
                  value={end_date}
                  onChange={(e) => setEndDate(e.target.value)}
                  title="End date/time"
                />
                <input
                  type="text"
                  placeholder="Setup duration (e.g., 60m)"
                  value={setup_duration}
                  onChange={(e) => setSetupDuration(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Setup location (optional)"
                  value={setup_location}
                  onChange={(e) => setSetupLocation(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="bzr-actions">
            <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit platform request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BoothApplication;
