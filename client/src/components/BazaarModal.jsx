import { useEffect, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import "../css/Bazaars.css";

import BazaarApplication from "./BazaarApplication";

const BazaarModal = ({vendorId}) => {
    const { selectedBazaar, clearSelectedBazaar, loading, error } = useBazaars();
    const [showForm, setShowForm] = useState(false);

    useEffect(() => {
        if (!selectedBazaar) return;
        const onKey = (e) => e.key === "Escape" && clearSelectedBazaar();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [selectedBazaar, clearSelectedBazaar]);

    if (!selectedBazaar) return null;
    const b = selectedBazaar;

    return (
        <>
            <div className="bzr-modal-overlay" onClick={clearSelectedBazaar}>
                <div
                    className="bzr-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Bazaar details"
                    onClick={(e) => e.stopPropagation()}
                >
                    <header className="bzr-modal-header">
                        <h2>{b.name || "Untitled Bazaar"}</h2>
                        <button className="bzr-close" onClick={clearSelectedBazaar} aria-label="Close">×</button>
                    </header>

                    <div className="bzr-modal-body">
                        <p className="bzr-desc">{b.description?.trim() || "No description."}</p>

                        <ul className="bzr-meta">
                            <li><span>Location</span><strong>{b.location || "—"}</strong></li>
                            <li><span>Starts</span><strong>{b.start_date ? new Date(b.start_date).toLocaleString() : "—"}</strong></li>
                            <li><span>Ends</span><strong>{b.end_date ? new Date(b.end_date).toLocaleString() : "—"}</strong></li>
                            <li><span>Reg. deadline</span><strong>{b.registration_deadline ? new Date(b.registration_deadline).toLocaleString() : "—"}</strong></li>
                        </ul>

                        {loading && <div className="bzr-alert">Refreshing details…</div>}
                        {error && <div className="bzr-alert">{error}</div>}
                        <footer className="bzr-actions">
                            <button className="btn secondary" onClick={clearSelectedBazaar}>Close</button>
                            <button className="bzr-btn primary" onClick={() => setShowForm(true)}>Apply</button>
                        </footer>
                    </div>
                </div>

                {showForm && (
                    <BazaarApplication
                        bazaar={b}
                        onClose={() => setShowForm(false)}
                        onSuccess={() => {}}
                        vendorId={vendorId}
                    />
                )}
            </div>
        </>
    );
};


export default BazaarModal;