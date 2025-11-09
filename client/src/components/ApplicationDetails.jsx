import { use, useEffect, useState } from "react";
import { getBazaar, cancelParticipationRequest } from "../api";
import "../css/Bazaars.css";

const ApplicationDetails = ({ application, onClose }) => {
    const app = Array.isArray(application) ? application[0] : application;

    const [canceling, setCanceling] = useState(false);
    const [cancelError, setCancelError] = useState("");
    const [bazaar, setBazaar] = useState(null);

    useEffect(() => {
    (async () => {
        const res = await getBazaar(app.bazaar);
        setBazaar(res?.data?.bazaar ?? res?.data ?? res ?? null);
    })();
    }, [app.bazaar]);

    const b = {
    name: bazaar?.name || "Untitled Bazaar",
    location: bazaar?.location || "—",
    start_date: bazaar?.start_date ?? null,
    end_date: bazaar?.end_date ?? null,
    registration_deadline: bazaar?.registration_deadline ?? null,
    };

    const close = () => onClose && onClose();

    useEffect(() => {
        const onKey = (e) => e.key === "Escape" && close();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, []);

    const canCancel = app.status === "pending";

    const handleCancel = async () => {
        console.log("Initiating cancellation for application:", app.bazaar, app.vendor_id);
        if (!app.bazaar || !app.vendor_id) return;
        setCancelError("");
        setCanceling(true);
        try {
            console.log("Cancelling application for bazaar ID:", app.bazaar, "and vendor ID:", app.vendor_id);
        await cancelParticipationRequest(app.bazaar, app.vendor_id);
        close();
        } catch (e) {
        setCancelError(e?.response?.data?.message || e?.message || "Failed to cancel request.");
        } finally {
        setCanceling(false);
        }
    };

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
            <h2>{b.name}</h2>
            <button className="bzr-close" onClick={close} aria-label="Close">×</button>
            </header>

            <div className="bzr-modal-body">
            <section className="bzr-modal-body">
                <h3>{b.name}</h3>
                <ul className="bzr-meta">
                <li><span>Location</span><strong>{b.location}</strong></li>
                <li><span>Starts</span><strong>{b.start_date ? new Date(b.start_date).toLocaleString() : "—"}</strong></li>
                <li><span>Ends</span><strong>{b.end_date ? new Date(b.end_date).toLocaleString() : "—"}</strong></li>
                </ul>
            </section>

            <section className="bzr-modal-body">
                <h3>Your Application</h3>
                <ul className="bzr-meta">
                <li><span>Company</span><strong>{app.company_name || "—"}</strong></li>
                <li><span>Booth size</span><strong>{app.booth_size || "—"}</strong></li>
                <li><span>Status</span><strong>{app.status || "—"}</strong></li>
                <li><span>Submitted</span><strong>{app.submitted_at ? new Date(app.submitted_at).toLocaleString() : "—"}</strong></li>
                </ul>

                {(Array.isArray(app.names) || Array.isArray(app.emails)) && (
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
