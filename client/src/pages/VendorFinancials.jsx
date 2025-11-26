import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import API, {
  getPaymentInvoicesByVendor,
  updatePaymentInvoiceStatus,
  uploadCompanyVerificationDocs,
  getCompanyDocuments,
  getFileDownloadUrl,
} from "../api";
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

  const [taxCardFile, setTaxCardFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [uploadingDocs, setUploadingDocs] = useState(false);
  const [docsNotice, setDocsNotice] = useState(null);
  const [companyDocs, setCompanyDocs] = useState({});
  const [docsLoading, setDocsLoading] = useState(false);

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

  const navigate = useNavigate();

  const redirect = async () => {
    navigate("/vendor");
  };

  const fetchCompanyDocs = useCallback(async () => {
    if (!user) {
      setCompanyDocs({});
      return;
    }
    setDocsLoading(true);
    try {
      const vendorId = user._id ?? user.id;
      const res = await getCompanyDocuments(vendorId);
      setCompanyDocs(res.data?.documents || {});
    } catch (err) {
      if (err.response?.status === 404) {
        setCompanyDocs({});
      } else {
        console.error(err);
      }
    } finally {
      setDocsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchCompanyDocs();
  }, [fetchCompanyDocs]);

  const markPaid = async (inv) => {
    try {
      await updatePaymentInvoiceStatus({
        name: inv.name,
        vendor_id: inv.vendor_id,
        status: "Paid",
      });
      setInvoices((prev) =>
        prev.map((x) =>
          String(x._id) === String(inv._id)
            ? { ...x, status: "Paid", paid_at: new Date().toISOString() }
            : x
        )
      );
    } catch (e) {
      console.error(e);
      alert("Failed to update status.");
    }
  };

  const handleViewReceipt = async (inv) => {
    console.log("view receipt for", inv);
    if (!inv?._id) return;
    try {
      const baseUrl = API?.defaults?.baseURL || "";
      const requestUrl = `${baseUrl}/api/invoices/${inv._id}/receipt`;

      const res = await fetch(requestUrl, {
        method: "GET",
        headers: { Accept: "application/pdf" },
      });

      if (!res.ok) throw new Error(`Failed to fetch receipt (${res.status})`);

      const blob = await res.blob();
      const cd = res.headers.get("content-disposition") || "";
      const match = cd.match(/filename\*?=(?:UTF-8'')?"?([^";\n]+)/i);
      const filename = match ? decodeURIComponent(match[1]) : `receipt-${inv._id}.pdf`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Unable to download receipt.");
    }
  };

  const fmtMoney = (n) => (typeof n === "number" ? `${n.toFixed(2)}` : "—");
  const fmtDate = (d) => (d ? new Date(d).toLocaleString() : "—");

  const visible = useMemo(() => {
    let rows = [...invoices];

    const needle = q.trim().toLowerCase();
    if (needle) {
      rows = rows.filter((r) =>
        `${r.name || ""} ${r.company_name || ""} ${
          r.location || r.setup_location || ""
        }`
          .toLowerCase()
          .includes(needle)
      );
    }

    if (statusFilter !== "all")
      rows = rows.filter((r) => (r.status || "Unpaid") === statusFilter);
    if (typeFilter !== "all")
      rows = rows.filter((r) => (r.invoice_type || "") === typeFilter);

    rows.sort((a, b) => {
      if (sortBy === "dueSoon")
        return new Date(a.due_date || 0) - new Date(b.due_date || 0);
      if (sortBy === "recent")
        return new Date(b.created_at || 0) - new Date(a.created_at || 0);
      if (sortBy === "amount")
        return (b.fee ?? -Infinity) - (a.fee ?? -Infinity);
      if (sortBy === "type")
        return String(a.invoice_type || "").localeCompare(
          String(b.invoice_type || "")
        );
      return 0;
    });

    return rows;
  }, [invoices, q, statusFilter, typeFilter, sortBy]);

  const handleUpload = async () => {
    if (!user) {
      setDocsNotice({
        type: "error",
        text: "You must be logged in to upload documents.",
      });
      return;
    }

    if (!taxCardFile && !logoFile) {
      setDocsNotice({
        type: "error",
        text: "Please select at least one file to upload.",
      });
      return;
    }

    try {
      setUploadingDocs(true);
      setDocsNotice(null);

      const vendorId = user._id ?? user.id;
      const formData = new FormData();

      formData.append("vendor_id", vendorId);
      const displayName = user.company_name || user.name || "";
      if (displayName) formData.append("name", displayName);

      if (taxCardFile) formData.append("tax_card", taxCardFile);
      if (logoFile) formData.append("logo", logoFile);

      await uploadCompanyVerificationDocs(vendorId, formData);
      await fetchCompanyDocs();
      setTaxCardFile(null);
      setLogoFile(null);

      setDocsNotice({
        type: "success",
        text: "Company documents uploaded successfully.",
      });
    } catch (err) {
      console.error(err);
      setDocsNotice({
        type: "error",
        text: "Failed to upload company documents.",
      });
    } finally {
      setUploadingDocs(false);
    }
  };

  const handleViewDocument = (doc) => {
    if (!doc?.id) return;
    const url = getFileDownloadUrl(doc.id);
    if (url) window.open(url, "_blank", "noopener");
  };

  const renderDocStatus = (doc, emptyText) => {
    if (docsLoading) {
      return (
        <small style={{ display: "block", opacity: 0.7 }}>
          Checking documents...
        </small>
      );
    }

    if (!doc) {
      return (
        <small style={{ display: "block", opacity: 0.6 }}>{emptyText}</small>
      );
    }

    return (
      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          marginTop: 6,
          flexWrap: "wrap",
        }}
      >
        <small style={{ opacity: 0.8 }}>
          Uploaded {doc.uploadDate ? new Date(doc.uploadDate).toLocaleString() : ""}
        </small>
        <button
          className="bzr-btn ghost"
          style={{ padding: "2px 12px", fontSize: 12 }}
          onClick={() => handleViewDocument(doc)}
        >
          View
        </button>
      </div>
    );
  };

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
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="dueSoon">Due soon</option>
              <option value="recent">Most recent</option>
              <option value="amount">Amount</option>
              <option value="type">Type</option>
            </select>

            <button
              className="bzr-btn ghost"
              onClick={() => setFiltersOpen((v) => !v)}
            >
              Filters
            </button>
          </div>

          <button className="bzr-btn" onClick={() => redirect()}>Dashboard</button>

          {filtersOpen && (
            <div
              className="bzr-card"
              style={{
                position: "absolute",
                right: 0,
                top: "100%",
                marginTop: 8,
                width: 280,
                zIndex: 20,
              }}
            >
              <div className="bzr-card-head">
                <h2>Filters</h2>
              </div>
              <ul className="bzr-meta">
                <li
                  style={{ display: "flex", gap: 8, alignItems: "center" }}
                >
                  <span>Status</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="Unpaid">Unpaid</option>
                    <option value="Paid">Paid</option>
                  </select>
                </li>
                <li
                  style={{ display: "flex", gap: 8, alignItems: "center" }}
                >
                  <span>Type</span>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  >
                    <option value="all">All</option>
                    <option value="Bazaar">Bazaar</option>
                    <option value="Booth">Booth</option>
                  </select>
                </li>
              </ul>
              <div className="bzr-card-actions">
                <button
                  className="bzr-btn"
                  onClick={() => setFiltersOpen(false)}
                >
                  Done
                </button>
                <button
                  className="bzr-btn ghost"
                  onClick={() => {
                    setStatusFilter("all");
                    setTypeFilter("all");
                    setFiltersOpen(false);
                  }}
                >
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
        <div className="bzr-card">
          <div className="bzr-card-head">
            <h2>Company documents</h2>
          </div>
          <div className="bzr-desc" style={{ marginBottom: 12 }}>
            Upload your tax card and company logo. You can update these at any
            time.
          </div>

          <ul
            className="bzr-meta"
            style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
          >
            <li
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span>Tax card</span>
              <input
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) =>
                  setTaxCardFile(e.target.files?.[0] ?? null)
                }
              />
              {taxCardFile && (
                <small style={{ display: "block", opacity: 0.8 }}>
                  Selected: {taxCardFile.name}
                </small>
              )}
              {renderDocStatus(
                companyDocs?.tax_card,
                "No tax card uploaded yet."
              )}
            </li>
            <li
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              <span>Company logo</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
              />
              {logoFile && (
                <small style={{ display: "block", opacity: 0.8 }}>
                  Selected: {logoFile.name}
                </small>
              )}
              {renderDocStatus(
                companyDocs?.logo,
                "No company logo uploaded yet."
              )}
            </li>
          </ul>

          {docsNotice && (
            <div
              className={`bzr-alert${
                docsNotice.type === "error" ? " danger" : ""
              }`}
              style={{ marginTop: 12, marginBottom: 4 }}
            >
              {docsNotice.text}
            </div>
          )}

          <div className="bzr-card-actions">
            <button
              className="bzr-btn primary"
              onClick={handleUpload}
              disabled={uploadingDocs}
            >
              {uploadingDocs ? "Uploading…" : "Save documents"}
            </button>
          </div>
        </div>

        {/* Invoices */}
        {visible.length > 0 ? (
          visible.map((r) => (
            <div key={r._id} className="bzr-card">
              <div className="bzr-card-head">
                <h2>{r.name || "Invoice"}</h2>
                <span className="bzr-badge">{r.invoice_type || "—"}</span>
              </div>

              <div className="bzr-desc">
                {r.status === "Paid"
                  ? "Payment received."
                  : "Payment pending. Please complete before the due date."}
              </div>

              <ul className="bzr-meta">
                <li>
                  <span>Vendor</span>
                  <strong>{r.company_name || "—"}</strong>
                </li>
                <li>
                  <span>Location</span>
                  <strong>{r.location || r.setup_location || "—"}</strong>
                </li>
                <li>
                  <span>Fee (L.E)</span>
                  <strong>{fmtMoney(r.fee)}</strong>
                </li>
                <li>
                  <span>Due</span>
                  <strong
                    style={{
                      color:
                        r.status === "Unpaid" ? "var(--danger)" : "inherit",
                    }}
                  >
                    {fmtDate(r.due_date)}
                  </strong>
                </li>
                <li>
                  <span>Status</span>
                  <strong
                    className={`bzr-status ${String(
                      r.status || "Unpaid"
                    ).toLowerCase()}`}
                  >
                    {r.status || "Unpaid"}
                  </strong>
                </li>
              </ul>

              <div style={{ justifyContent: "flex-start" }} className="bzr-card-actions">
                {r.status === "Paid" ? (
                  <button className="bzr-btn" onClick={() => handleViewReceipt(r)}>View receipt</button>
                ) : (
                  <button
                    className="bzr-btn primary"
                    onClick={() => markPaid(r)}
                  >
                    Pay
                  </button>
                )}
              </div>
            </div>
          ))
        ) : (
          !loading && (
            <div className="bzr-empty">
              <h3>No payments yet</h3>
              <p>
                Accepted bazaar and booth requests will appear here with their
                fees and due dates.
              </p>
              <div style={{ marginTop: 10 }}>
                <button className="bzr-btn">Browse bazaars</button>
                <button
                  className="bzr-btn ghost"
                  style={{ marginLeft: 8 }}
                >
                  Learn more
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
