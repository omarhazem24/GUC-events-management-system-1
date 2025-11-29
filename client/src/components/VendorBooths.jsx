import { useEffect, useState } from "react";
import { viewPlatformApplications } from "../api";
import BoothApplication from "./BoothApplication";
import ApplicationDetails from "./ApplicationDetails";
import "../css/Bazaars.css";

const PAGE_SIZE = 9;

const VendorBooths = ({ vendorId }) => {
  const [apps, setApps] = useState([]);
  const [showBoothApp, setShowBoothApp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [ selectedApp, setSelectedApp ] = useState(null);

  const [appsPage, setAppsPage] = useState(1);

  const fetchApps = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await viewPlatformApplications(vendorId);
      const list =
        data?.applications ||
        data?.platformApplications ||
        data?.booths ||
        data ||
        [];
      setApps(Array.isArray(list) ? list : []);
      setAppsPage(1);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (vendorId) fetchApps();
    else {
      setApps([]);
      setAppsPage(1);
    }
  }, [vendorId]);

  const skeletons = Array.from({ length: 6 }).map((_, i) => (
    <article className="bzr-card skeleton" key={`sk-${i}`}>
      <div className="sk-line sk-title" />
      <div className="sk-line" />
      <div className="sk-line short" />
      <div className="sk-actions" />
    </article>
  ));

  const Empty = () => (
    <div className="bzr-empty">
      <h3>No platform booth applications</h3>
      <p>Click “Apply for Booth” to create your first application.</p>
    </div>
  );

  const StatusBadge = ({ status = "pending" }) => (
    <span className={`bzr-status ${status}`}>{status[0].toUpperCase() + status.slice(1)}</span>
  );

  const appsTotalPages = Math.max(1, Math.ceil((apps?.length || 0) / PAGE_SIZE));
  const appsStart = (appsPage - 1) * PAGE_SIZE;
  const appsCurrent = apps.slice(appsStart, appsStart + PAGE_SIZE);
  const appsGoPrev = () => setAppsPage((p) => Math.max(1, p - 1));
  const appsGoNext = () => setAppsPage((p) => Math.min(appsTotalPages, p + 1));
  const appsGoTo = (n) => setAppsPage(() => Math.min(Math.max(1, n), appsTotalPages));

  return (
    <div className="bzr-shell">
      <div className="bzr-header">
        <div className="bzr-title">
          <h2>Booth Information</h2>
          <p>Check your platform booth applications here.</p>
        </div>
        <div className="bzr-actions">
          <button className="btn" onClick={() => setShowBoothApp(true)}>
            Apply for Booth
          </button>

          <button className="bzr-button" onClick={fetchApps} disabled={loading} aria-label="Refresh list">
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {error && <div className="bzr-alert">{error}</div>}
      {!vendorId && <div className="bzr-alert">Sign in to view your applications.</div>}

      <main className="bzr-grid">
        {loading
          ? skeletons
          : apps.length === 0
          ? <Empty />
          : appsCurrent.map((app) => (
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
                  <h2>{app.name || "Unnamed booth"}</h2>
                  <StatusBadge status={app.status} />
                </div>

                <ul className="bzr-meta">
                  <li>
                    <span>Size</span>
                    <strong>{app.booth_size || "—"}</strong>
                  </li>
                  <li>
                    <span>Start</span>
                    <strong>
                      {app.start_date ? new Date(app.start_date).toLocaleString() : "—"}
                    </strong>
                  </li>
                  <li>
                    <span>End</span>
                    <strong>
                      {app.end_date ? new Date(app.end_date).toLocaleString() : "—"}
                    </strong>
                  </li>
                </ul>

                <p className="bzr-desc">
                  {app.setup_location ? `Setup @ ${app.setup_location}` : "No setup location."}
                  {app.setup_duration ? ` • Duration: ${app.setup_duration}` : ""}
                </p>

                {Array.isArray(app.names) && app.names.length > 0 && (
                  <div className="bzr-small">
                    {app.names.length} participant{app.names.length > 1 ? "s" : ""}
                  </div>
                )}
              </article>
            ))}

            {selectedApp && (
              <ApplicationDetails
                  application={selectedApp}
                  onClose={() => setSelectedApp(null)}
                  flag={'booth'}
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

      {showBoothApp && (
        <BoothApplication
          vendorId={vendorId}
          onClose={() => setShowBoothApp(false)}
          onSuccess={() => {
            setShowBoothApp(false);
            fetchApps();
          }}
        />
      )}
    </div>
  );
};

export default VendorBooths;
