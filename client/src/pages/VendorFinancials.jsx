import { useEffect, useMemo, useState } from "react";
import { getPaymentInvoicesByVendor, updatePaymentInvoiceStatus } from "../api";
import useAuth from "../hooks/useAuth";
import "../css/Bazaars.css";

export default function VendorFinancials() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("dueSoon");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const vendorId = user._id ?? user.id;
        const res = await getPaymentInvoicesByVendor(vendorId);
        setInvoices(res.data || []);
      } catch (e) {
        console.error(e);
        setError("Failed to load invoices.");
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const markPaid = async (inv) => {
    try {
      await updatePaymentInvoiceStatus({ name: inv.name, vendor_id: inv.vendor_id, status: "Paid" });
      setInvoices((prev) =>
        prev.map((x) => (String(x._id) === String(inv._id) ? { ...x, status: "Paid", paid_at: new Date().toISOString() } : x))
      );
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    }
  };

  const fmtMoney = (n) => (typeof n === "number" ? `${n.toFixed(2)}` : "—");
  const fmtDate  = (d) => (d ? new Date(d).toLocaleString() : "—");

  const visible = useMemo(() => {
    let rows = [...invoices];

    const needle = q.trim().toLowerCase();
    if (needle) {
      rows = rows.filter((r) =>
        `${r.name || ""} ${r.company_name || ""} ${r.location || r.setup_location || ""}`
          .toLowerCase()
          .includes(needle)
      );
    }

    if (statusFilter !== "all") rows = rows.filter((r) => (r.status || "Unpaid") === statusFilter);
    if (typeFilter !== "all") rows = rows.filter((r) => (r.invoice_type || "") === typeFilter);

    rows.sort((a, b) => {
      if (sortBy === "dueSoon")  return new Date(a.due_date || 0) - new Date(b.due_date || 0);
      if (sortBy === "recent")   return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      if (sortBy === "amount")   return (b.fee ?? -Infinity) - (a.fee ?? -Infinity);
      if (sortBy === "type")     return String(a.invoice_type || "").localeCompare(String(b.invoice_type || ""));
      return 0;
    });

    return rows;
  }, [invoices, q, statusFilter, typeFilter, sortBy]);

  return (
    <div className="bzr-shell">
      <div className="bzr-header">
        <div className="bzr-title">
          <h1>User Financials</h1>
          <p>All upcoming payments for your accepted bazaar and booth requests.</p>
        </div>

        <div className="bzr-actions" style={{ position: "relative" }}>
          <div className="bzr-search">
            <input
              placeholder="Search payments…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="bzr-sort">
            <label>Sort</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="dueSoon">Due soon</option>
              <option value="recent">Most recent</option>
              <option value="amount">Amount</option>
              <option value="type">Type</option>
            </select>

            <button className="bzr-btn ghost">
              Filters
            </button>
          </div>

          <button className="bzr-btn">Export</button>

          {filtersOpen && (
            <div className="bzr-card" style={{ position: "absolute", right: 0, top: "100%", marginTop: 8, width: 280, zIndex: 20 }}>
              <div className="bzr-card-head"><h2>Filters</h2></div>
              <ul className="bzr-meta">
                <li style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span>Status</span>
                  <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Paid">Paid</option>
                  </select>
                </li>
                <li style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <span>Type</span>
                  <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                    <option value="all">All</option>
                    <option value="Bazaar">Bazaar</option>
                    <option value="Booth">Booth</option>
                  </select>
                </li>
              </ul>
              <div className="bzr-card-actions">
                <button className="bzr-btn" onClick={() => setFiltersOpen(false)}>Done</button>
                <button className="bzr-btn ghost" onClick={() => { setStatusFilter("all"); setTypeFilter("all"); setFiltersOpen(false); }}>
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {loading && <div className="bzr-alert">Loading…</div>}
      {error && <div className="bzr-alert danger">{error}</div>}

      <div className="bzr-grid" style={{ marginTop: 18 }}>
        {visible.length > 0 ? (
          visible.map((r) => (
            <div key={r._id} className="bzr-card">
              <div className="bzr-card-head">
                <h2>{r.name || "Invoice"}</h2>
                <span className="bzr-badge">{r.invoice_type || "—"}</span>
              </div>

              <div className="bzr-desc">
                {r.status === "Paid" ? "Payment received." : "Payment pending. Please complete before the due date."}
              </div>

              <ul className="bzr-meta">
                <li><span>Vendor</span><strong>{r.company_name || "—"}</strong></li>
                <li><span>Location</span><strong>{r.location || r.setup_location || "—"}</strong></li>
                <li><span>Fee (L.E)</span><strong>{fmtMoney(r.fee)}</strong></li>
                <li><span>Due</span>
                  <strong style={{ color: r.status === "Unpaid" ? "var(--danger)" : "inherit" }}>
                    {fmtDate(r.due_date)}
                  </strong>
                </li>
                <li><span>Status</span>
                  <strong className={`bzr-status ${String(r.status || "Unpaid").toLowerCase()}`}>
                    {r.status || "Unpaid"}
                  </strong>
                </li>
              </ul>

              <div className="bzr-card-actions">
                <button className="bzr-btn ghost">Details</button>
                {r.status === "Paid" ? (
                  <button className="bzr-btn">View receipt</button>
                ) : (
                  <button className="bzr-btn primary" onClick={() => markPaid(r)}>Pay</button>
                )}
              </div>
            </div>
          ))
        ) : (
          !loading && (
            <div className="bzr-empty">
              <h3>No payments yet</h3>
              <p>Accepted bazaar and booth requests will appear here with their fees and due dates.</p>
              <div style={{ marginTop: 10 }}>
                <button className="bzr-btn">Browse bazaars</button>
                <button className="bzr-btn ghost" style={{ marginLeft: 8 }}>Learn more</button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
