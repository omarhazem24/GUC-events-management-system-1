import "../css/Feedback.css"

export default function Wallet({ onClose, balance, transactions }) {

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

  const closeButtonStyle = {
    background: "none",
    border: "none",
    color: "var(--text)",
    fontSize: "22px",
    cursor: "pointer",
  };

  const toggleContainer = {
    display: "flex",
    gap: "10px",
    justifyContent: "center",
    marginBottom: "16px",
  };

  const contentStyle = {
    flex: 1,               // <-- lets this section expand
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

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        {/* Header */}
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>Your Wallet</h2>
          <button onClick={onClose} style={closeButtonStyle}>
            ✕
          </button>
        </div>

        {/* Toggle */}
        <div style={toggleContainer}>
            <h3>Balance: {balance}USD</h3>
        </div>

        {/* Content Area */}
        <div style={contentStyle}>

          {transactions.length > 0 &&
            transactions.map((t, i) => (
              <div key={i} style={ratingBubble}>
                <strong style={{ fontSize: "1.1rem" }}>{t.amount}USD</strong>
                <p style={{ marginTop: "4px" }}>Transaction at: {t.date_time}</p>
                <p style={{ marginTop: "4px" }}>Payment Method: {t.method}</p>
                <p style={{ marginTop: "4px" }}>Transaction Type: {t.transaction_type}</p>
                <p style={{ marginTop: "4px" }}>Event Type: {t.event_type}</p>
                <p style={{ marginTop: "4px" }}>Event Name: {t.event_name}</p>

              </div>
            ))
            }

          {transactions.length === 0 && (
            <p style={{ opacity: 0.6 }}>No transactions yet.</p>
          )}
        </div>

      </div>
    </div>
  );
}