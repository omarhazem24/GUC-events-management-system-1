import React from "react";
import "../css/Bazaars.css";
import { getFileDownloadUrl } from "../api";

const VendorDetails = ({ vendor, onClose }) => {
  if (!vendor) return null;

  // vendor.ids may be an array of file ids (strings) or populated file objects
  const docs = Array.isArray(vendor.ids)
    ? vendor.ids
    : Array.isArray(vendor.documents)
    ? vendor.documents
    : [];

  const resolveFileId = (d) => {
    if (!d) return null;
    if (typeof d === "string") return d;
    if (d.id) return d.id;
    if (d._id) return d._id;
    if (d.fileId) return d.fileId;
    return null;
  };

  return (
    <div className="bzr-modal-overlay" role="dialog" aria-modal="true">
      <div className="bzr-modal">
        <div className="bzr-modal-header">
          <h3>Vendor Details</h3>
          <button
            className="bzr-btn icon"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="bzr-modal-body">
          <p><strong>Company Name:</strong> {vendor.company_name || "N/A"}</p>
          <p><strong>Booth Size:</strong> {vendor.booth_size || "N/A"}</p>
          <p>
            <strong>Names:</strong>{" "}
            {Array.isArray(vendor.names) && vendor.names.length > 0
              ? vendor.names.join(", ")
              : "N/A"}
          </p>
          <p>
            <strong>Emails:</strong>{" "}
            {Array.isArray(vendor.emails) && vendor.emails.length > 0
              ? vendor.emails.join(", ")
              : "N/A"}
          </p>
          <p><strong>Status:</strong> {vendor.status || "N/A"}</p>
          <p>
            <strong>Request Date:</strong>{" "}
            {vendor.requestDate
              ? new Date(vendor.requestDate).toLocaleString()
              : "N/A"}
          </p>
          <p>
            <strong>Decision Date:</strong>{" "}
            {vendor.decisionDate
              ? new Date(vendor.decisionDate).toLocaleString()
              : "N/A"}
          </p>
          <p><strong>Remarks:</strong> {vendor.remarks || "N/A"}</p>

          {/* ID Documents */}
          <div style={{ marginTop: 12 }}>
            <strong>ID Documents:</strong>
            {docs.length === 0 ? (
              <div style={{ marginTop: 6, opacity: 0.7 }}>No ID documents uploaded.</div>
            ) : (
              <div style={{ marginTop: 8 }}>
                <ul style={{ display: "flex", gap: 12, flexWrap: "wrap", padding: 0, listStyle: "none" }}>
                  {docs.map((d, i) => {
                    const fileId = resolveFileId(d);
                    const url = fileId ? getFileDownloadUrl(fileId) : (d?.path ? d.path : null);
                    const filename = d?.filename || d?.originalName || d?.originalname || `Document ${i + 1}`;
                    const mimetype = d?.mimetype || "";

                    return (
                      <li key={fileId || filename + i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: 120 }}>
                        {url ? (
                          mimetype.startsWith?.("image") || /\.(jpe?g|png|webp|gif)$/i.test(filename) ? (
                            <a href={url} target="_blank" rel="noopener noreferrer">
                              <img
                                src={url}
                                alt={filename}
                                style={{ width: 100, height: 80, objectFit: "cover", borderRadius: 6, display: "block", border: "1px solid #e6e6e6" }}
                              />
                            </a>
                          ) : (
                            <div style={{ width: 100, height: 80, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 6, border: "1px solid #e6e6e6", background: "#fafafa" }}>
                              <span style={{ fontSize: 12, textAlign: "center", padding: 6 }}>Non-image file</span>
                            </div>
                          )
                        ) : (
                          <div style={{ width: 100, height: 80, borderRadius: 6, border: "1px solid #eee", display: "flex", alignItems: "center", justifyContent: "center", color: "#999" }}>
                            No preview
                          </div>
                        )}

                        <small style={{ marginTop: 6, textAlign: "center", maxWidth: 110, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{filename}</small>

                        <div style={{ marginTop: 6, display: "flex", gap: 6 }}>
                          {url && (
                            <>
                              <button
                                className="bzr-btn ghost"
                                onClick={() => window.open(url, "_blank", "noopener")}
                                style={{ padding: "4px 8px", fontSize: 12 }}
                              >
                                View
                              </button>
                              <a
                                className="bzr-btn"
                                href={url}
                                download={filename}
                                style={{ padding: "4px 8px", fontSize: 12, textDecoration: "none", display: "inline-block" }}
                              >
                                Download
                              </a>
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>

        <div className="bzr-modal-footer">
          <button className="bzr-btn primary" onClick={onClose}>
            OK
          </button>
        </div>
      </div>
    </div>
  );
};

export default VendorDetails;
