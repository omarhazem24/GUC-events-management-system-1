import PDFDocument from "pdfkit";

async function buildReceiptPDF(invoice) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const chunks = [];
      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text("Payment Receipt", { align: "left" });
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor("#555")
        .text(`Receipt #: ${invoice._id || "—"}`)
        .text(`Paid at: ${invoice.paid_at ? new Date(invoice.paid_at).toLocaleString() : "—"}`)
        .text(`Due date: ${invoice.due_date ? new Date(invoice.due_date).toLocaleString() : "—"}`);
      doc.moveDown();

      doc.fillColor("#000").fontSize(12).text("Details", { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(11)
        .text(`Vendor: ${invoice.company_name || invoice.vendor_id || "—"}`)
        .text(`Invoice name: ${invoice.name || "—"}`)
        .text(`Type: ${invoice.invoice_type || "—"}`)
        .text(`Location: ${invoice.setup_location || "—"}`);
      doc.moveDown();

      doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor("#ddd").stroke().moveDown();

      const fmt = (n) => (typeof n === "number" ? n.toFixed(2) : "—");
      doc.fontSize(12).text("Amount", { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(24).text(`${fmt(invoice.fee)} L.E`, { align: "left" });
      doc.moveDown();

      doc.fontSize(10).fillColor("#666")
        .text("Thank you for your payment.", { align: "left" });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

export async function buildUserReceiptPDF(transaction) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40 });
      const chunks = [];
      doc.on("data", (c) => chunks.push(c));
      doc.on("end", () => resolve(Buffer.concat(chunks)));

      doc.fontSize(18).text("Payment Receipt", { align: "left" });
      doc.moveDown(0.5);
      doc.fontSize(10).fillColor("#555")
        .text(`Receipt #: ${transaction._id || "—"}`)
        .text(`Paid at: ${transaction.date_time ? new Date(transaction.date_time).toLocaleString() : "—"}`)
      doc.moveDown();

      doc.fillColor("#000").fontSize(12).text("Details", { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(11)
        .text(`Email: ${transaction.owner || "—"}`)
        .text(`Event Name: ${transaction.event_name || "—"}`)
        .text(`Event Type: ${transaction.event_type || "—"}`)
        .text(`Payment Method: ${transaction.method || "—"}`)
      doc.moveDown();

      doc.moveTo(40, doc.y).lineTo(555, doc.y).strokeColor("#ddd").stroke().moveDown();

      const fmt = (n) => (typeof n === "number" ? n.toFixed(2) : "—");
      doc.fontSize(12).text("Amount", { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(24).text(`${fmt(transaction.amount)} USD`, { align: "left" });
      doc.moveDown();

      doc.fontSize(10).fillColor("#666")
        .text("Thank you for your payment.", { align: "left" });

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

export default buildReceiptPDF;