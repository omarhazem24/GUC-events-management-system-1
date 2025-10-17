import React from "react";
import "../css/Bazaars.css";

const VendorDetails = ({ vendor, onClose }) => {
  if (!vendor) return null;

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
