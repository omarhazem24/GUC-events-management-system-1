import { useBazaars } from "../context/BazaarContext";
import { useState, useEffect, use } from "react";
import { viewBazaars } from "../api";
import "../css/Bazaars.css";

const BazaarList = () => {
  const { bazaars = [], loading, error, selectBazaar, fetchBazaarById, setBazaars, setLoading, setError } = useBazaars();
  const [vendorId, setVendorId] = useState("");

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

  useEffect(() => { fetchBazaars(); }, []);

  const handleOpen = async (bazaar) => {
    selectBazaar(bazaar);
    await fetchBazaarById(bazaar._id);
  };

  return (
    <div className="bzr-shell">
      <header className="bzr-header">
        <div className="bzr-title">
          <h1>Bazaars</h1>
          <p>Browse available events.</p>
        </div>
      </header>

      {error && <div className="bzr-alert">{error}</div>}

      <main className="bzr-grid">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <article className="bzr-card skeleton" key={`s-${i}`}>
                <div className="sk-line sk-title" />
                <div className="sk-line" />
                <div className="sk-line short" />
                <div className="sk-actions" />
              </article>
            ))
          : bazaars.length === 0
          ? (
            <div className="bzr-empty">
              <h3>No bazaars yet</h3>
              <p>Check back soon.</p>
            </div>
          )
          : bazaars.map((bazaar) => (
              <article className="bzr-card" key={bazaar._id} onClick={() => handleOpen(bazaar)} onKeyDown={(e) => e.key === "Enter" && handleOpen(b)}>
                <div className="bzr-card-head">
                  <h2>{bazaar.name || "Untitled Bazaar"}</h2>
                  <span className="bzr-badge">
                    {bazaar.location || "No location"}
                  </span>
                </div>

                <p className="bzr-desc">
                  {bazaar.description?.trim()
                    ? bazaar.description
                    : "No description provided."}
                </p>

                <ul className="bzr-meta">
                  <li>
                    <span>Starts</span>
                    <strong>
                      {bazaar.start_date
                        ? new Date(bazaar.start_date).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                  <li>
                    <span>Ends</span>
                    <strong>
                      {bazaar.end_date
                        ? new Date(bazaar.end_date).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                  <li>
                    <span>Reg. deadline</span>
                    <strong>
                      {bazaar.registration_deadline
                        ? new Date(bazaar.registration_deadline).toLocaleDateString()
                        : "—"}
                    </strong>
                  </li>
                </ul>
              </article>
            ))}
      </main>
    </div>
  );
};

export default BazaarList;
