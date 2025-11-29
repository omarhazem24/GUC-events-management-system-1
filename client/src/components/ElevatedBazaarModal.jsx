import { useEffect, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import useAuth from "../hooks/useAuth";
import "../css/Bazaars.css";
import VendorDetails from "./VendorDetails.jsx";

const ElevatedBazaarModal = () => {
    const { selectedBazaar, clearSelectedBazaar, loading, error } = useBazaars();
    const { user } = useAuth();
    const [selectedVendor, setSelectedVendor] = useState(null);

    const viewVendorDetails = (vendor) => {
    setSelectedVendor(vendor);
    };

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

                        <p>Participating Vendors:</p>
                        <ul className="bzr-meta-mod">
                        {Array.isArray(b.attendees) && b.attendees.length > 0 ? (
                            b.attendees.map((vendor, index) => {
                            const company = vendor?.company_name?.trim() || "Unnamed Company";
                            const count = Array.isArray(vendor?.names) ? vendor.names.length : 0;
                            const status = (vendor?.status || "pending").toLowerCase();

                            return (
                                <li key={vendor?.vendor_id || vendor?._id || index}>
                                    <div className="row">
                                        <span className="title">{company}</span>
                                        <span className={`status ${status}`}>{vendor?.status || "Pending"}</span>
                                    </div>
                                    <small className="sub">
                                        {count} {count === 1 ? "participant" : "participants"}
                                    </small>

                                    <div className="actions">
                                        <button
                                            className="bzr-btn ghost small"
                                            onClick={() => viewVendorDetails(vendor)}
                                        >
                                            View Details
                                        </button>
                                        {(user?.role === "Events Office" || user?.role === "Admin") && (
                                            <button
                                                className="bzr-btn ghost small"
                                                onClick={() => viewVendorDetails(vendor)}
                                                style={{ marginLeft: 4 }}
                                            >
                                                View/Download Docs
                                            </button>
                                        )}
                                    </div>
                                </li>
                            );
                            })
                        ) : (
                            <li>No vendors have applied yet.</li>
                        )}
                        </ul>

                        {selectedVendor && (
                            <VendorDetails
                                vendor={selectedVendor}
                                onClose={() => setSelectedVendor(null)}
                            />
                        )}
                        {loading && <div className="bzr-alert">Refreshing details…</div>}
                        {error && <div className="bzr-alert">{error}</div>}
                        <footer className="bzr-actions">
                            <button className="btn secondary" onClick={clearSelectedBazaar}>Close</button>
                        </footer>
                    </div>
                </div>
            </div>
        </>
    );
};


export default ElevatedBazaarModal;