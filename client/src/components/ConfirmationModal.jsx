import { useEffect } from "react";

const closeButtonStyle = {
background: "none",
border: "none",
color: "var(--text)",
fontSize: "22px",
cursor: "pointer",
};

const overlayStyle = {
position: "fixed",
inset: 0,
background: "rgba(0,0,0,0.45)",
backdropFilter: "blur(4px)",
display: "flex",
alignItems: "center",
justifyContent: "center",
zIndex: 999,
};

const modalStyle = {
background: "var(--panel)",
border: `1px solid var(--border)`,
width: "min(900px, 90vw)",
height: "min(85vh, 700px)",
borderRadius: "20px",
display: "flex",
flexDirection: "column",
padding: "20px",
boxShadow: "var(--shadow)",
};

const headerStyle = {
display: "flex",
justifyContent: "space-between",
alignItems: "center",
marginBottom: "16px",
};

  const toggleContainer = {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "16px",
  };

  const contentStyle = {
    flex: 1,
    overflowY: "auto",
    paddingRight: "6px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
    background: "none",
  };

  const ratingBubble = {
    background: "var(--card)",
    border: `1px solid var(--border)`,
    padding: "16px",
    borderRadius: "14px",
    boxShadow: "var(--shadow)",
  };

export default function ConfirmationModal({
	title = "Are you sure",
	text,
	onClose,
	onCancel,
	onConfirm,
	confirmText = "Confirm",
	cancelText = "Cancel",
}){

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <button onClick={onClose} style={closeButtonStyle}>
            ✕
          </button>
        </div>

        <div style={contentStyle}>
            <p>{text}</p>
        </div>

        <div style={toggleContainer}>
            <button
                onClick={onCancel}
                className="trips-btn primary"
            >
                {cancelText}
            </button>

            <button
                onClick={onConfirm}
                className="trips-btn primary"
            >
                {confirmText}
            </button>
        </div>

      </div>
    </div>
  );
}