import { useEffect, useState } from "react";
import { useBazaars } from "../context/BazaarContext";
import { viewParticipatingBazaars, viewApplications } from "../api";
import ApplicationDetails from "./ApplicationDetails";
import "../css/Bazaars.css";

const PAGE_SIZE = 9;

const StatusBadge = ({ status = "pending" }) => (
  <span className={`bzr-status ${status}`}>{status[0].toUpperCase() + status.slice(1)}</span>
);

const AcceptedBazaars = ({ vendorId = "" }) => {
    const { selectBazaar, fetchBazaarById } = useBazaars();
    const [ selectedApp, setSelectedApp ] = useState(null);

    const vendor_id = vendorId ?? "";
    const [accepted, setAccepted] = useState([]);     
    const [apps, setApps] = useState([]);              
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [acceptedPage, setAcceptedPage] = useState(1);
    const [appsPage, setAppsPage] = useState(1);

  const printapplicationtoconsole = (app) => {
    console.log("Application details:", app);
  }
  
  const fetchBoth = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, aRes] = await Promise.all([
        viewParticipatingBazaars(vendor_id),
        viewApplications(vendor_id),
      ]);

      const acceptedList =
        pRes?.data?.bazaars ||
        pRes?.data?.participating ||
        pRes?.data ||
        [];

      const appsList =
        aRes?.data?.applications ||
        aRes?.data?.platformApplications ||
        aRes?.data ||
        [];

      setAccepted(Array.isArray(acceptedList) ? acceptedList : []);
      setApps(Array.isArray(appsList) ? appsList : []);
      setAcceptedPage(1);
      setAppsPage(1);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
        if (!vendor_id) {
            if (!cancelled) {
                setAccepted([]);
                setApps([]);
                setLoading(false);
            }
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const [pRes, aRes] = await Promise.all([
                viewParticipatingBazaars(vendor_id),
                viewApplications(vendor_id),
            ]);
            const acceptedList =
                pRes?.data?.bazaars || pRes?.data?.participating || pRes?.data || [];
            const appsList =
                aRes?.data?.applications || aRes?.data?.platformApplications || aRes?.data || [];

            if (!cancelled) {
                setAccepted(Array.isArray(acceptedList) ? acceptedList : []);
                setApps(Array.isArray(appsList) ? appsList : []);
                setAcceptedPage(1);
                setAppsPage(1);
            }
        } catch (e) {
            if (!cancelled) setError(e.response?.data?.message || e.message);
        } finally {
            if (!cancelled) setLoading(false);
        }
    };

    fetchData();
    return () => { cancelled = true; };
  }, [vendorId]);

  const skeletons = Array.from({ length: 6 }).map((_, i) => (
    <article className="bzr-card skeleton" key={`sk-${i}`}>
      <div className="sk-line sk-title" />
      <div className="sk-line" />
      <div className="sk-line short" />
      <div className="sk-actions" />
    </article>
  ));

  const acceptedTotalPages = Math.max(1, Math.ceil((accepted?.length || 0) / PAGE_SIZE));
  const acceptedStart = (acceptedPage - 1) * PAGE_SIZE;
  const acceptedCurrent = accepted.slice(acceptedStart, acceptedStart + PAGE_SIZE);
  const acceptedGoPrev = () => setAcceptedPage((p) => Math.max(1, p - 1));
  const acceptedGoNext = () => setAcceptedPage((p) => Math.min(acceptedTotalPages, p + 1));
  const acceptedGoTo = (n) => setAcceptedPage(() => Math.min(Math.max(1, n), acceptedTotalPages));

  const appsTotalPages = Math.max(1, Math.ceil((apps?.length || 0) / PAGE_SIZE));
  const appsStart = (appsPage - 1) * PAGE_SIZE;
  const appsCurrent = apps.slice(appsStart, appsStart + PAGE_SIZE);
  const appsGoPrev = () => setAppsPage((p) => Math.max(1, p - 1));
  const appsGoNext = () => setAppsPage((p) => Math.min(appsTotalPages, p + 1));
  const appsGoTo = (n) => setAppsPage(() => Math.min(Math.max(1, n), appsTotalPages));

  return (
    <div className="bzr-shell">
      <header className="bzr-header">
        <div className="bzr-title">
          <h1>Accepted Bazaars</h1>
          <p>Browse the bazaars you will be participating in.</p>
        </div>

        <button className="bzr-button" onClick={fetchBoth} disabled={loading} aria-label="Refresh list">
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </header>

      {error && <div className="bzr-alert">{error}</div>}

      <main className="bzr-grid">
        {loading
          ? skeletons
          : accepted.length === 0
          ? (
            <div className="bzr-empty">
              <h3>No accepted bazaars yet</h3>
              <p>Once organizers approve you, they’ll show up here.</p>
            </div>
          )
          : acceptedCurrent.map((b) => {
              const bazaar = b?.bazaar?.name ? b.bazaar : b;
              return (
                <article
                  className="bzr-card"
                  key={bazaar._id}
                >
                  <div className="bzr-card-head">
                    <h2>{bazaar.name || "Untitled Bazaar"}</h2>
                    <span className="bzr-badge">{bazaar.location || "No location"}</span>
                  </div>

                  <p className="bzr-desc">
                    {bazaar.description?.trim() || "No description provided."}
                  </p>

                  <ul className="bzr-meta">
                    <li>
                      <span>Starts</span>
                      <strong>{bazaar.start_date ? new Date(bazaar.start_date).toLocaleDateString() : "—"}</strong>
                    </li>
                    <li>
                      <span>Ends</span>
                      <strong>{bazaar.end_date ? new Date(bazaar.end_date).toLocaleDateString() : "—"}</strong>
                    </li>
                    <li>
                      <span>Reg. deadline</span>
                      <strong>{bazaar.registration_deadline ? new Date(bazaar.registration_deadline).toLocaleDateString() : "—"}</strong>
                    </li>
                  </ul>
                </article>
              );
            })}
      </main>

      {accepted.length > PAGE_SIZE && (
        <div className="bzr-pager">
          <button className="pager-btn" onClick={acceptedGoPrev} disabled={acceptedPage === 1} aria-label="Previous page">‹</button>
          <div className="pager-info">
            <button className="pager-page" onClick={() => acceptedGoTo(1)} disabled={acceptedPage === 1}>First</button>
            <span>Page {acceptedPage} of {acceptedTotalPages}</span>
            <button className="pager-page" onClick={() => acceptedGoTo(acceptedTotalPages)} disabled={acceptedPage === acceptedTotalPages}>Last</button>
          </div>
          <button className="pager-btn" onClick={acceptedGoNext} disabled={acceptedPage === acceptedTotalPages} aria-label="Next page">›</button>
        </div>
      )}

      <br />
      <br />
      <section className="bzr-section">
        <div className="bzr-header">
          <div className="bzr-title">
            <h2>All Applications</h2>
            <p>Track your pending, approved, and rejected applications.</p>
          </div>
        </div>

        <main className="bzr-grid">
          {loading
            ? skeletons
            : apps.length === 0
            ? (
              <div className="bzr-empty">
                <h3>No applications yet</h3>
                <p>Apply to a bazaar to see it listed here.</p>
              </div>
            )
            : appsCurrent.map((app) => {
                const bazaar = app?.bazaar?.name ? app.bazaar : app?.bazaar;
                const title =
                  bazaar?.name || app?.bazaar_name || "Bazaar Application";
                const loc =
                  bazaar?.location || app?.location || "—";
                return (
                  <article className="bzr-card" 
                    key={app._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      setSelectedApp(app);
                    }}
                    onKeyDown={(e) => e.key === "Enter" && (
                      setSelectedApp(app)
                    )}
                    >
                    <div className="bzr-card-head">
                      <h2>{title}</h2>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="bzr-desc">
                      {app.booth_size ? `Booth size: ${app.booth_size}` : "—"}
                    </p>
                    <ul className="bzr-meta">
                      <li>
                        <span>Location</span>
                        <strong>{loc}</strong>
                      </li>
                      <li>
                        <span>Submitted</span>
                        <strong>
                          {app.submitted_at
                            ? new Date(app.submitted_at).toLocaleString()
                            : "—"}
                        </strong>
                      </li>
                    </ul>
                  </article>
                );
              })}
              {selectedApp && (
              <ApplicationDetails
                  application={selectedApp}
                  onClose={() => setSelectedApp(null)}
                  flag={'bazaar'}
                />
              )}
        </main>

        {apps.length > PAGE_SIZE && (
          <div className="bzr-pager">
            <button className="pager-btn" onClick={appsGoPrev} disabled={appsPage === 1} aria-label="Previous page">‹</button>
            <div className="pager-info">
              <button className="pager-page" onClick={() => appsGoTo(1)} disabled={appsPage === 1}>First</button>
              <span>Page {appsPage} of {appsTotalPages}</span>
              <button className="pager-page" onClick={() => appsGoTo(appsTotalPages)} disabled={appsPage === appsTotalPages}>Last</button>
            </div>
            <button className="pager-btn" onClick={appsGoNext} disabled={appsPage === appsTotalPages} aria-label="Next page">›</button>
          </div>
        )}
      </section>
    </div>
  );
};

export default AcceptedBazaars;
