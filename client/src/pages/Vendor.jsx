import { useEffect, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import "../css/Bazaars.css";
import useAuth from "../hooks/useAuth";
import { logoutUser } from "../api";
import { useNavigate } from "react-router-dom";
import BazaarList from "../components/BazaarList";
import BazaarModal from "../components/BazaarModal";
import VendorBooths from "../components/VendorBooths";
import AcceptedBazaars from "../components/AcceptedBazaars";

const VendorPage = () => {
    const { user, setUser, setToken } = useAuth();
    const navigate = useNavigate();

    const { loading, error } = useBazaars();

    const [vendor_name, setVendorName] = useState("");
    const [vendor_id, setVendorID] = useState("");
    const [vendor_company, setVendorCompany] = useState("");

    const handleLogout = async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        await logoutUser({ email: user.email });
        setToken(null);
        setUser(null);
        navigate("/");
    };

    useEffect(() => {
        if(!user) return;
        const name =
            user.first_name;

        setVendorName(name || "");
        setVendorID(user.id || "");
        setVendorCompany(user.company_name || user.company || "");
        console.log("VendorPage userID changed:", vendor_id);
    }, [user]);

    return (
        <div className="bzr-shell">
            <header className="bzr-header">
                <div className="bzr-title">
                    <h1>Vendor Dashboard</h1>
                    <p>Manage your vendor profile and listings here.</p>
                </div>
                <div className="bzr-actions">
                    <div className="bzr-title" style={{ textAlign: 'right' }}>
                        <strong>{vendor_name || "Unnamed Vendor"}</strong>
                        <br />
                        <span>{vendor_company || "No company"} Representative</span>
                    </div>
                    <button onClick={handleLogout} className="bzr-btn danger">
                        Logout
                    </button>
                </div>
            </header>   

            <div className="bzr-list">
                {loading && <p>Loading bazaars…</p>}
                {error && <p className="err">{error}</p>}
                <BazaarList vendorId={vendor_id} />
            </div>

            <BazaarModal vendorId={vendor_id} />

            <AcceptedBazaars vendorId={vendor_id} />

            <div className="bzr-list">
                {loading && <p>Loading your booths…</p>}
                {error && <p className="err">{error}</p>}
                <VendorBooths vendorId={vendor_id} />
            </div>
        </div>
    );
};

export default VendorPage;
