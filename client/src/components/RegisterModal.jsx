import "../css/EventsPage.css";

export default function RegisterModal({ show, title, children, onClose, onConfirm, confirmText = "Confirm" }) {
  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-container glass">
        <h3 className="modal-heading">{title}</h3>
        <div className="modal-body">{children}</div>

        <div className="modal-actions">
          <button className="modal-cancel" onClick={onClose}>Cancel</button>
          <button className="modal-confirm" onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
}