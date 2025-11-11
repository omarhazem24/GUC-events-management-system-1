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
import ApplyLoyalty from "../components/ApplyLoyalty";

const VendorPage = () => {
    const { user, setUser, setToken } = useAuth();
    const navigate = useNavigate();

    const { loading, error } = useBazaars();

    const handleLogout = async () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        await logoutUser({ email: user.email });
        setToken(null);
        setUser(null);
        navigate("/");
    };

    const handleRedirect = async () => {
        navigate("/user-financials");
    };

    useEffect(() => {
        if(!user) return;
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
                        <strong>{user?.company_name || "No company"} Representative</strong>
                    </div>
                    <button onClick={handleRedirect} className="bzr-btn">
                        Financials
                    </button>

                    <button onClick={handleLogout} className="bzr-btn danger">
                        Logout
                    </button>
                </div>

            </header>   

            <div className="bzr-list">
                {loading && <p>Loading bazaars…</p>}
                {error && <p className="err">{error}</p>}
                <BazaarList vendorId={user?.id} />
            </div>

            <BazaarModal vendorId={user?.id} />

            <AcceptedBazaars vendorId={user?.id} />

            <div className="bzr-list">
                {loading && <p>Loading your booths…</p>}
                {error && <p className="err">{error}</p>}
                <VendorBooths vendorId={user?.id} />
            </div>
            <ApplyLoyalty />
        </div>
    );
};

export default VendorPage;
