import "../css/Modal.css"

const Modal = ({ title, children, onClose, onConfirm, confirmText = "Confirm" }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-container">
        <h3>{title}</h3>
        <div className="modal-content">{children}</div>
        <div className="modal-actions">
          <button className="cancel-btn" onClick={onClose}>Cancel</button>
          <button className="confirm-btn" onClick={onConfirm}>{confirmText}</button>
        </div>
      </div>
    </div>
  );
};

export default Modal;