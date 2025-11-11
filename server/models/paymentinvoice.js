import mongoose from "mongoose";

const paymentInvoiceSchema = new mongoose.Schema({
    name: { type: String }, //either bazaar name or booth name, depending on invoice_type
    vendor_id: { type: String, required: true },
    company_name: { type: String },
    invoice_type: { type: String, enum: ["Bazaar", "Booth"], required: true },
    setup_location: { type: String },
    fee: { type: Number, required: true },
    due_date: { type: Date, required: true },
    status: { type: String, enum: ["Paid", "Unpaid"], default: "Unpaid" },
    created_at: { type: Date, default: Date.now },
    paid_at: { type: Date }
});

export const PaymentInvoice = mongoose.model("PaymentInvoice", paymentInvoiceSchema);