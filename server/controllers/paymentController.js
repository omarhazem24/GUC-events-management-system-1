import { PaymentInvoice } from "../models/paymentinvoice.js";
import { user } from "../models/user.js";
import { sendPaymentReciptEmail } from "../utility.js";

export const calculateDueDate = (creation_date) => {
    let baseTime;
    if (!creation_date) {
        baseTime = Date.now();
    } else if (typeof creation_date === "number") {
        baseTime = creation_date;
    } else if (creation_date instanceof Date) {
        baseTime = creation_date.getTime();
    } else {
        baseTime = new Date(creation_date).getTime();
    }

    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
    return new Date(baseTime + THREE_DAYS_MS);
};

export const calculateFee = (invoice_type, booth_size, start_date, end_date, setup_location) => {
    let fee = 0;
    const duration = Math.ceil((new Date(end_date) - new Date(start_date)) / (1000 * 60 * 60 * 24));
    if (invoice_type === "Bazaar") {
        fee = 1000;
        if (booth_size === "4x4") {
            fee += 1600;
        }
        else if (booth_size === "2x2") {
            fee += 1100;
        }
    } else if (invoice_type === "Booth") {
        if (setup_location.toUpperCase() === "A") {
            fee = 300 * duration; 
        } else if (setup_location.toUpperCase() === "B") {
            fee = 500 * duration; 
        } else if (setup_location.toUpperCase() === "C") {
            fee = 900 * duration;
        } else if (setup_location.toUpperCase() === "D") {
            fee = 1100 * duration;
        }
    }
    return fee;
};

export const createPaymentInvoice = async (req, res, next) => {
    try {
        const { name, vendor_id, company_name, invoice_type, setup_location } = req.body;
        const fee = calculateFee(invoice_type, req.body.booth_size, req.body.start_date, req.body.end_date, setup_location);
        const due_date = calculateDueDate(req.body.createdAt);

        const newInvoice = new PaymentInvoice({
            name,
            vendor_id,
            company_name,
            invoice_type,
            setup_location,
            fee,
            due_date
        });
        const savedInvoice = await newInvoice.save();
        return res.status(200).json(savedInvoice);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

export const getPaymentInvoicesByVendor = async (req, res, next) => {
  try {
    const vendorId = req.params.id || req.params.vendorId || req.query.vendorId;
    if (!vendorId) return res.status(400).json({ message: "vendorId is required" });

    const invoices = await PaymentInvoice.find({ vendor_id: String(vendorId) });
    res.json(invoices);
  } catch (err) {
    next(err);
  }
};

export const updatePaymentInvoiceStatus = async (req, res, next) => {
  try {
    const { name, vendor_id } = req.params;
    const { status } = req.body;
    const update = { status, paid_at: status === "Paid" ? new Date() : null };

    const invoice = await PaymentInvoice.findOneAndUpdate({ name, vendor_id }, update, { new: true });
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    if (status === "Paid") {
        const vendor = await user
      .findById(vendor_id)
      .select("email")
      .lean();

      await sendPaymentReciptEmail(vendor.email, invoice);
    }
    res.json(invoice);
  } catch (err) {
    next(err);
  }
};

export const deletePaymentInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await PaymentInvoice.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Invoice not found" });
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
