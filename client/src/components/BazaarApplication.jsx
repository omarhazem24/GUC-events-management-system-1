import { useMemo, useState } from "react";
import { applyBazaar } from "../api";
import "../css/Bazaars.css";

const getDefaultVendorId = () => {
  try {
    const stored = JSON.parse(localStorage.getItem("user"));
    return stored?.vendor_id || stored?._id || stored?.id || "";
  } catch { return ""; }
};

const BazaarApplication = ({ bazaar, vendorId, onClose, onSuccess }) => {
  const [vendor_id, setVendorId] = useState(vendorId ?? getDefaultVendorId());
  const [booth_size, setBoothSize] = useState("2x2");

  const [participants, setParticipants] = useState([{ name: "", email: "", idFile: null }]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const canAdd = participants.length < 5;
  const canRemove = participants.length > 1;

  const names = useMemo(
    () => participants.map(p => p.name.trim()).filter(Boolean),
    [participants]
  );
  const emails = useMemo(
    () => participants.map(p => p.email.trim()).filter(Boolean),
    [participants]
  );

  const updateParticipant = (i, field, value) => {
    setParticipants(prev => {
      const copy = [...prev];
      copy[i] = { ...copy[i], [field]: value };
      return copy;
    });
  };

  const addRow = () => canAdd && setParticipants(p => [...p, { name: "", email: "", idFile: null }]);
  const removeRow = (i) => canRemove && setParticipants(p => p.filter((_, idx) => idx !== i));

  const validate = () => {
    if (!vendor_id) return "Vendor ID is required.";
    if (!booth_size) return "Booth size is required.";
    if (participants.some(p => !p.name.trim() || !p.email.trim()))
      return "All names and emails are required.";
    if (participants.length < 1 || participants.length > 5)
      return "You must list between 1 and 5 participants.";
    const bad = participants.find(p => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()));
    if (bad) return "Please provide valid email addresses.";
    if (names.length !== emails.length)
      return "Internal mismatch: names and emails must have the same length.";
    return null;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    const msg = validate();
    if (msg) { setError(msg); return; }
    setSubmitting(true);
    try {
      const form = new FormData();
      form.append("vendor_id", vendor_id);
      form.append("bazaar_name", bazaar.name);
      form.append("booth_size", booth_size);

      names.forEach(n => form.append("names[]", n));
      emails.forEach(em => form.append("emails[]", em));

      participants.forEach(p => { if (p.idFile) form.append("ids", p.idFile); });

      const { data } = await applyBazaar(bazaar._id, form);
      onSuccess?.(data);
      onClose();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 409
          ? "You already applied to this bazaar."
          : err.message);
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bzr-modal-overlay" onClick={onClose} style={{ zIndex: 60 }}>
      <div
        className="bzr-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Apply to bazaar"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bzr-modal-header">
          <h2>Apply to {bazaar?.name ?? "Bazaar"}</h2>
          <button className="bzr-close" onClick={onClose} aria-label="Close">×</button>
        </header>

        {error && <div className="bzr-alert">{error}</div>}

        <form className="bzr-form" onSubmit={submit}>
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
                    <button type="button" className="btn secondary" onClick={() => removeRow(i)} disabled={!canRemove}>−</button>
                    <button type="button" className="btn secondary" onClick={addRow} disabled={!canAdd}>＋</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bzr-actions">
            <button type="button" className="btn secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="bzr-btn primary" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BazaarApplication;
