import React, { useEffect, useState } from "react";
import "../css/Trips.css";
import { useNavigate } from "react-router-dom";

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/my-registered-events");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="trips" style={{ display: "grid", placeItems: "center", minHeight: "60vh" }}>
      <article className="trip-details" style={{ textAlign: "center", maxWidth: 640 }}>
        <h2 style={{ color: "var(--accent-2)", marginBottom: 12 }}>
          ✅ Payment Successful
        </h2>

        <p style={{ color: "var(--muted)", marginBottom: 16 }}>
          Your payment was completed successfully. Thank you!
        </p>

        <p className="redirect-text" style={{ color: "var(--text)" }}>
          Redirecting you back in <strong>{countdown}</strong> seconds...
        </p>

        <div style={{ marginTop: 24 }}>
          <button
            className="trips-btn primary"
            onClick={() => navigate("/my-registered-events")}
          >
            Return
          </button>
        </div>
      </article>
    </div>
  );
}