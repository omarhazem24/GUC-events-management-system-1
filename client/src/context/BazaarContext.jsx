import { createContext, useContext, useState, useEffect } from "react";
import { viewBazaar, viewBazaars, createBazaar, updateBazaar, deleteBazaar } from "../api";
//import { viewBazaar, viewBazaars, createBazaar, updateBazaar, deleteBazaar, applyBazaar, viewApplications, viewParticipatingBazaars, applyPlatformBooth } from "../api";

const BazaarContext = createContext();

export const BazaarContextProvider = ({ children }) => {
    const [bazaars, setBazaars] = useState([]);
    // const [applications, setApplications] = useState([]);
    // const [participatingBazaars, setParticipatingBazaars] = useState([]);
    const [selectedBazaar, setSelectedBazaar] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBazaars = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await viewBazaars();
            setBazaars(res?.data?.bazaars || []);
        } catch (err) {
            setError(err?.response?.data?.message || err.message || "Failed to fetch bazaars");
        } finally {
            setLoading(false);
        }
    };

    const selectBazaar = (bazaarOrId) => {
        if (typeof bazaarOrId === "string") {
            setSelectedBazaar(bazaars.find(b => b._id === bazaarOrId) || null);
        } else {
            setSelectedBazaar(bazaarOrId || null);
        }
    };

    const clearSelectedBazaar = () => setSelectedBazaar(null);

    const addBazaar = async (bazaar) => {
        try {
        const { data } = await createBazaar(bazaar);
        setBazaars(prev => [...prev, data.bazaar]);
        } catch (err) {
        setError(err.message || "Failed to create bazaar");
        }
    };
    
    const fetchBazaarById = async (id) => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await viewBazaar(id);
            setSelectedBazaar(data?.bazaar ?? null);
        } catch (err) {
            setError(err.message || "Failed to fetch bazaar");
        } finally {
            setLoading(false);
        }
    };

    const editBazaar = async (id, updatedData) => {
        try {
            const { data } = await updateBazaar(id, updatedData);
            setBazaars((prev) =>
                prev.map((b) => (b._id === id ? data.bazaar : b))
            );
        } catch (err) {
            setError(err.message || "Failed to update bazaar");
        }
    };

    const removeBazaar = async (id) => {
    try {
        await deleteBazaar(id);
        setBazaars((prev) => prev.filter((b) => b._id !== id));
    } catch (err) {
        console.error("Failed to delete bazaar:", err);
    }
    };

    return (
    <BazaarContext.Provider
      value={{
        bazaars,
        setBazaars,
        setError,
        setLoading,
        selectedBazaar,
        loading,
        error,
        fetchBazaars,
        fetchBazaarById,
        addBazaar,
        editBazaar,
        removeBazaar,
        selectBazaar,
        clearSelectedBazaar,
      }}
    >
        {children}
    </BazaarContext.Provider>
    );
};

export const useBazaars = () => useContext(BazaarContext);