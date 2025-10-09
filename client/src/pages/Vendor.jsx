import { useEffect, useMemo, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import "../css/Bazaars.css";

import BazaarList from "../components/BazaarList";
import BazaarModal from "../components/BazaarModal";
import VendorBooths from "../components/VendorBooths";
import AcceptedBazaars from "../components/AcceptedBazaars";

const VendorPage = () => {
    const { token } = JSON.parse(localStorage.getItem("user")) || {};
    const { bazaars, dispatch } = useBazaars();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [vendor_name, setVendorName] = useState("");
    const [vendor_id, setVendorID] = useState("");
    const [vendor_company, setVendorCompany] = useState("");

    const [showBoothApp, setShowBoothApp] = useState(false);

    return (
        <div className="bzr-shell">
            <header className="bzr-header">
                <div className="bzr-title">
                    <h1>Welcome</h1>
                    <p>Manage your vendor profile and listings here.</p>
                </div>
            </header>
            <div className= "bzr-list">
                {loading && <p>Loading bazaars…</p>}
                {error && <p className="err">{error}</p>}
                <BazaarList bazaars={bazaars} />
            </div>
            <BazaarModal />
            <AcceptedBazaars />

            <div className= "bzr-list">
                {loading && <p>Loading your booths…</p>}
                {error && <p className="err">{error}</p>}
                <VendorBooths />
            </div>
        </div>
    );
};

export default VendorPage;
