import React, { useEffect, useState } from "react";
import "../css/Trips.css";
import "../css/VerifyEmail.css";
import { verifyEmail } from "../api";
import { useNavigate, useLocation } from "react-router-dom";

export default function VerifyEmail() {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("");
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const token = params.get("token");

    if (!token) {
      setStatus("error");
      setMessage("Verification link is missing or invalid.");
      return;
    }

    (async () => {
      const result = await verifyEmail(token);
      if (result.data.message) {
        setStatus("success");
        setMessage(result.data.message);
      } else {
        setStatus("error");
        setMessage(result.data.error);
      }
    })();
  }, []);

  useEffect(() => {
    if (status === "loading") return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          navigate("/");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [status]);

  return (
    <div className="trips" style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}>
      <article className="trip-details" style={{ textAlign: 'center', maxWidth: 640 }}>
        {status === "loading" ? (
          <div className="spinner"></div>
        ) : (
          <>
            <h2 className={status === "success" ? "success" : "error"}>
              {message}
            </h2>
            {status === "success" && (
              <p className="redirect-text">
                Redirecting to login page in <strong>{countdown}</strong> seconds...
              </p>
            )}
          </>
        )}
      </article>
    </div>
  );
}
