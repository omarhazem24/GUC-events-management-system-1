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
    const u = user;
    const vendorId = u.user_id;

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
        const name =
            u.first_name || u.last_name
                ? `${u.first_name || ""} ${u.last_name || ""}`.trim()
                : u.name || "";

        setVendorName(name || "");
        setVendorID(u.id || "");
        setVendorCompany(u.company_name || u.company || "");
        console.log("VendorPage userID changed:", vendorId);
    }, [
        u.first_name,
        u.last_name,
        u.name,
        u.company_name,
        u.company,
        u.vendor_id,
        u.id,
        u._id,
    ]);

    return (
        <div className="bzr-shell">
            <header className="bzr-header">
                <button onClick={handleLogout} className="register-button">
                    Logout
                </button>
                <div className="bzr-title">
                    <h1>Welcome</h1>
                    <p>Manage your vendor profile and listings here.</p>
                </div>
                <div className="bzr-title">
                    <strong>{vendor_name || "Unnamed Vendor"}</strong>
                    <br />
                    <span>{vendor_company || "No company"} Represantative</span>
                    <br />
                </div>
            </header>   

            <div className="bzr-list">
                {loading && <p>Loading bazaars…</p>}
                {error && <p className="err">{error}</p>}
                <BazaarList vendorId={vendorId} />
            </div>

            <BazaarModal vendorId={vendorId} />

            <AcceptedBazaars vendorId={vendorId} />

            <div className="bzr-list">
                {loading && <p>Loading your booths…</p>}
                {error && <p className="err">{error}</p>}
                <VendorBooths vendorId={vendorId} />
            </div>
        </div>
    );
};

export default VendorPage;
