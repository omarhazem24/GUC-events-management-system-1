import { useEffect, useState } from "react";
import { getBazaar, cancelParticipationRequest } from "../api";
import "../css/Bazaars.css";

const ApplicationDetails = ({ application, onClose, flag }) => {
  const app = Array.isArray(application) ? application[0] : application;

  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [bazaar, setBazaar] = useState(null);

  useEffect(() => {
    if (flag !== "bazaar" || !app?.bazaar) return;
    (async () => {
      const res = await getBazaar(app.bazaar);
      setBazaar(res?.data?.bazaar ?? res?.data ?? res ?? null);
    })();
  }, [flag, app?.bazaar]);

  const close = () => onClose && onClose();

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const canCancel = app.status === "pending";

  const handleCancel = async () => {
    setCancelError("");
    setCanceling(true);
    try {
      if (flag === "booth") {
        await cancelParticipationRequest({
          flag: "booth",
          vendorId: app.vendor_id,
          name: app.name,
        });
      } else {
        await cancelParticipationRequest({
          flag: "bazaar",
          vendorId: app.vendor_id,
          bazaarId: app.bazaar,
        });
      }
      close();
    } catch (e) {
      setCancelError(e?.response?.data?.message || e?.message || "Failed to cancel request.");
    } finally {
      setCanceling(false);
    }
  };

  const fmt = (d) => (d ? new Date(d).toLocaleString() : "—");
  const hasParticipants = Array.isArray(app?.names) || Array.isArray(app?.emails);
  const ids = Array.isArray(app?.ids) ? app.ids : [];

  return (
    <div className="bzr-modal-overlay" onClick={close}>
      <div
        className="bzr-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Application details"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="bzr-modal-header">
          <h2>
            {flag === "booth"
              ? (app?.name || "Platform Booth")
              : (bazaar?.name || "Untitled Bazaar")}
          </h2>
          <button className="bzr-close" onClick={close} aria-label="Close">×</button>
        </header>

        <div className="bzr-modal-body">
          {flag === "bazaar" ? (
            <section className="bzr-modal-body">
              <h3>{bazaar?.name || "Untitled Bazaar"}</h3>
              <ul className="bzr-meta">
                <li><span>Location</span><strong>{bazaar?.location || "—"}</strong></li>
                <li><span>Starts</span><strong>{fmt(bazaar?.start_date)}</strong></li>
                <li><span>Ends</span><strong>{fmt(bazaar?.end_date)}</strong></li>
                <li><span>Registration deadline</span><strong>{fmt(bazaar?.registration_deadline)}</strong></li>
              </ul>
            </section>
          ) : (
            <section className="bzr-modal-body">
              <h3>{app?.name || "Platform Booth"}</h3>
              <ul className="bzr-meta">
                <li><span>Setup location</span><strong>{app?.setup_location || "—"}</strong></li>
                <li><span>Start</span><strong>{fmt(app?.start_date)}</strong></li>
                <li><span>End</span><strong>{fmt(app?.end_date)}</strong></li>
                <li><span>Setup duration</span><strong>{app?.setup_duration || "—"}</strong></li>
              </ul>
            </section>
          )}

          <section className="bzr-modal-body">
            <h3>{flag === "booth" ? "Your Booth Request" : "Your Application"}</h3>
            <ul className="bzr-meta">
              <li><span>Company</span><strong>{app?.company_name || "—"}</strong></li>
              <li><span>Booth size</span><strong>{app?.booth_size || "—"}</strong></li>
              <li><span>Status</span><strong>{app?.status || "—"}</strong></li>
              <li><span>Submitted</span><strong>{fmt(app?.submitted_at)}</strong></li>
            </ul>

            {hasParticipants && (
              <div className="bzr-meta-mod">
                <div>
                  <h4 className="bzr-modal-body">Names</h4>
                  <ol className="row">
                    {(app.names || []).map((n, i) => (<li key={`n-${i}`}>{n}</li>))}
                  </ol>
                </div>
                <div>
                  <h4 className="bzr-modal-body">Emails</h4>
                  <ol className="row">
                    {(app.emails || []).map((e, i) => (<li key={`e-${i}`}>{e}</li>))}
                  </ol>
                </div>
                {!!ids.length && (
                  <div>
                    <h4 className="bzr-modal-body">ID Images</h4>
                    <ol className="row">
                      {ids.map((src, i) => (
                        <li key={`id-${i}`}>
                          <img
                            src={src}
                            alt={`ID ${i + 1}`}
                            style={{ maxWidth: 80, maxHeight: 80, objectFit: "cover", borderRadius: 6 }}
                          />
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            )}
          </section>

          {cancelError && <div className="bzr-alert">{cancelError}</div>}

          <footer className="bzr-actions">
            <button className="btn secondary" onClick={close}>Close</button>
            <button
              className="btn primary"
              disabled={!canCancel || canceling}
              onClick={handleCancel}
              aria-disabled={!canCancel || canceling}
            >
              {canceling ? "Cancelling…" : "Cancel request"}
            </button>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default ApplicationDetails;
