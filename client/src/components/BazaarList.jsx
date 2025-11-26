import { useBazaars } from "../context/BazaarContext";
import { useState, useEffect } from "react";
import { viewBazaars } from "../api";
import "../css/Bazaars.css";

const PAGE_SIZE = 9;

const BazaarList = () => {
  const { bazaars = [], loading, error, selectBazaar, fetchBazaarById, setBazaars, setLoading, setError } = useBazaars();
  const [vendorId, setVendorId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchBazaars = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await viewBazaars();
      setBazaars(res?.data?.bazaars || []);
      setCurrentPage(1);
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

  const totalPages = Math.max(1, Math.ceil((bazaars?.length || 0) / PAGE_SIZE));
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const currentBazaars = bazaars.slice(startIndex, startIndex + PAGE_SIZE);

  const goPrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
  const goTo = (n) => setCurrentPage(() => Math.min(Math.max(1, n), totalPages));

  return (
    <div className="bzr-shell">
      <header className="bzr-header">
        <div className="bzr-title">
          <h1>Bazaars</h1>
          <p>Browse available events.</p>
        </div>
        <button onClick={fetchBazaars} className="bzr-btn">
          Refresh
        </button>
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
          : currentBazaars.length === 0
          ? (
            <div className="bzr-empty">
              <h3>No bazaars yet</h3>
              <p>Check back soon.</p>
            </div>
          )
          : currentBazaars.map((bazaar) => (
              <article
                className="bzr-card"
                key={bazaar._id}
                role="button"
                tabIndex={0}
                onClick={() => handleOpen(bazaar)}
                onKeyDown={(e) => e.key === "Enter" && handleOpen(bazaar)}
              >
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

      {bazaars.length > PAGE_SIZE && (
        <div className="bzr-pager">
          <button className="pager-btn" onClick={goPrev} disabled={currentPage === 1} aria-label="Previous page">‹</button>
          <div className="pager-info">
            <button className="pager-page" onClick={() => goTo(1)} disabled={currentPage === 1}>First</button>
            <span>Page {currentPage} of {totalPages}</span>
            <button className="pager-page" onClick={() => goTo(totalPages)} disabled={currentPage === totalPages}>Last</button>
          </div>
          <button className="pager-btn" onClick={goNext} disabled={currentPage === totalPages} aria-label="Next page">›</button>
        </div>
      )}
    </div>
  );
};

export default BazaarList;
