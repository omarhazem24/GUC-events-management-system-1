import { useEffect, useState } from "react";
import "../css/EventsPage.css";

export default function RestrictAccessModal({
  show,
  event,
  onClose,
  onConfirm,
}) {
  const [selectedRoles, setSelectedRoles] = useState([]);

  const roles = ["Student", "Professor", "TA", "Staff"];

  const toggleRole = (role) => {
    setSelectedRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  // ✅ Load allowedRoles when modal opens
  useEffect(() => {
    if (show && event?.allowedRoles) {
      setSelectedRoles(event.allowedRoles);
    }
  }, [show, event]);

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container glass">
        <h3
          className="modal-heading"
          style={{ color: "white", textAlign: "left" }}
        >
          Restrict Access
        </h3>

        <div
          className="modal-body"
          style={{ color: "white", textAlign: "left" }}
        >
          {roles.map((role) => (
            <label
              key={role}
              style={{
                display: "block",
                padding: "6px 0",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={selectedRoles.includes(role)}
                onChange={() => toggleRole(role)}
                style={{ marginRight: "8px" }}
              />
              {role}
            </label>
          ))}
        </div>

        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>
            Cancel
          </button>

          <button
            className="modal-confirm"
            onClick={() => onConfirm(selectedRoles)}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
