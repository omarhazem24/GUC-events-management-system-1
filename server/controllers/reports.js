import { Bazaar } from "../models/bazaar.js";
import { PlatformApplication } from "../models/platformBooth.js";
import { Trip } from "../models/trips.js";
import { workShop } from "../models/workShop.js";
import { GymSession } from "../models/gymSessions.js";
import { PaymentInvoice } from "../models/paymentinvoice.js";
import { conference } from "../models/conference.js";
import pkg from "exceljs";
const { Workbook } = pkg;
import QRCode from "qrcode";
import PDFDocument from "pdfkit";

// Helper to safely get length of nested arrays
const safeLen = (v) => (Array.isArray(v) ? v.length : 0);

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function attendeesReport(req, res, next) {
  try {
    const { type, name, startDate, endDate } = req.query || {};
    console.log("Attendees report - type:", type, "name:", name);

    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    // Helper functions
    const computeBazaarTotals = (list) => {
      const vendors = list.reduce((s, x) => s + (x.vendors || 0), 0);
      const persons = list.reduce((s, x) => s + (x.persons || 0), 0);
      return { vendors, persons };
    };
    const computePlatformTotals = (list) => {
      const applications = list.reduce((s, x) => s + (x.applications || 0), 0);
      const persons = list.reduce((s, x) => s + (x.persons || 0), 0);
      return { applications, persons };
    };
    const computeSimpleTotals = (list) => ({ persons: list.reduce((s, x) => s + (x.persons || 0), 0) });

    const filterByName = (list, name) => {
      if (!name) return list;
      const exact = new RegExp(`^${escapeRegex(name)}$`, "i");
      const partial = new RegExp(escapeRegex(name), "i");
      const exactMatches = list.filter((x) => exact.test(x.name));
      if (exactMatches.length > 0) return exactMatches;
      return list.filter((x) => partial.test(x.name));
    };

    // Bazaars
    console.log("Fetching bazaars...");
    let bazaars = [];
    try {
      bazaars = await Bazaar.find({ archived: { $ne: true } }).lean();
      console.log("Found bazaars:", bazaars.length);
    } catch (e) {
      console.error("Error fetching bazaars:", e);
      throw new Error("Failed to fetch bazaars: " + e.message);
    }
    const perBazaar = [];
    
    for (const b of bazaars) {
      if (start && b.start_date && new Date(b.start_date) < start) continue;
      if (end && b.start_date && new Date(b.start_date) > end) continue;

      const vendors = Array.isArray(b.attendees) ? b.attendees.length : 0;
      let persons = 0;
      if (Array.isArray(b.attendees)) {
        for (const a of b.attendees) {
          if (Array.isArray(a.names)) persons += a.names.length;
        }
      }
      perBazaar.push({ id: b._id, name: b.name, vendors, persons });
    }

    // Platform applications
    let platforms = [];
    try {
      platforms = await PlatformApplication.find({ archived: { $ne: true } }).lean();
    } catch (e) {
      console.error("Error fetching platforms:", e);
      throw new Error("Failed to fetch platforms: " + e.message);
    }
    const perPlatform = [];
    
    for (const p of platforms) {
      if (start && p.start_date && new Date(p.start_date) < start) continue;
      if (end && p.start_date && new Date(p.start_date) > end) continue;
      const applications = 1; // each doc is one application
      const persons = Array.isArray(p.names) ? p.names.length : 0;
      perPlatform.push({ id: p._id, name: p.name || p.company_name, applications, persons });
    }

    // Trips
    let trips = [];
    try {
      trips = await Trip.find({ archived: { $ne: true } }).lean();
    } catch (e) {
      console.error("Error fetching trips:", e);
      throw new Error("Failed to fetch trips: " + e.message);
    }
    const perTrip = [];
    
    for (const t of trips) {
      if (start && t.startTime && new Date(t.startTime) < start) continue;
      if (end && t.startTime && new Date(t.startTime) > end) continue;
      const persons = Array.isArray(t.participants) ? t.participants.length : 0;
      perTrip.push({ id: t._id, name: t.name, persons });
    }

    // Workshops
    let workshops = [];
    try {
      workshops = await workShop.find({ archived: { $ne: true } }).lean();
    } catch (e) {
      console.error("Error fetching workshops:", e);
      throw new Error("Failed to fetch workshops: " + e.message);
    }
    const perWorkshop = [];
    
    for (const w of workshops) {
      if (start && w.startDate && new Date(w.startDate) < start) continue;
      if (end && w.startDate && new Date(w.startDate) > end) continue;
      const persons = Array.isArray(w.attendees) ? w.attendees.length : 0;
      perWorkshop.push({ id: w._id, name: w.name, persons });
    }

    // Gym sessions
    let gyms = [];
    try {
      gyms = await GymSession.find({ archived: { $ne: true } }).lean();
    } catch (e) {
      console.error("Error fetching gym sessions:", e);
      throw new Error("Failed to fetch gym sessions: " + e.message);
    }
    const perGym = [];
    
    for (const g of gyms) {
      if (start && g.dateTime && new Date(g.dateTime) < start) continue;
      if (end && g.dateTime && new Date(g.dateTime) > end) continue;
      const persons = Array.isArray(g.participants) ? g.participants.length : 0;
      perGym.push({ id: g._id, name: g.location || String(g._id), persons });
    }

    // If a specific type requested, return per-event rows for that type and totals for those rows
    if (type && type !== "all") {
      if (type === "bazaar") {
        const rows = name ? filterByName(perBazaar, name) : perBazaar;
        const t = computeBazaarTotals(rows);
        return res.json({ totals: { bazaars: t }, perEvent: { bazaars: rows } });
      }
      if (type === "platform") {
        const rows = name ? filterByName(perPlatform, name) : perPlatform;
        const t = computePlatformTotals(rows);
        return res.json({ totals: { platformBooths: t }, perEvent: { platformBooths: rows } });
      }
      if (type === "trip") {
        const rows = name ? filterByName(perTrip, name) : perTrip;
        const t = computeSimpleTotals(rows);
        return res.json({ totals: { trips: t }, perEvent: { trips: rows } });
      }
      if (type === "workshop") {
        const rows = name ? filterByName(perWorkshop, name) : perWorkshop;
        const t = computeSimpleTotals(rows);
        return res.json({ totals: { workshops: t }, perEvent: { workshops: rows } });
      }
      if (type === "gymSession") {
        const rows = name ? filterByName(perGym, name) : perGym;
        const t = computeSimpleTotals(rows);
        return res.json({ totals: { gymSessions: t }, perEvent: { gymSessions: rows } });
      }
      // If unknown type, return error
      return res.status(400).json({ error: "Invalid type" });
    }

    // type=all or no type: return full payload
    const totals = {
      bazaars: computeBazaarTotals(perBazaar),
      platformBooths: computePlatformTotals(perPlatform),
      trips: computeSimpleTotals(perTrip),
      workshops: computeSimpleTotals(perWorkshop),
      gymSessions: computeSimpleTotals(perGym),
    };
    totals.overallPersons = totals.bazaars.persons + totals.platformBooths.persons + totals.trips.persons + totals.workshops.persons + totals.gymSessions.persons;
    
    return res.json({ totals, perEvent: { bazaars: perBazaar, platformBooths: perPlatform, trips: perTrip, workshops: perWorkshop, gymSessions: perGym } });
  } catch (err) {
    console.error("Attendees report error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate attendees report" });
  }
}

// Generate a PDF file containing the QR code (one page) for an event registration URL
export async function generateEventQrPdf(req, res, next) {
  try {
    const { type, id } = req.query || {};
    if (!type) return res.status(400).json({ error: "type is required" });
    const url = id
      ? `http://localhost:5173/visitor-register?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`
      : `http://localhost:5173/visitor-register?type=${encodeURIComponent(type)}`;

    const dataUrl = await QRCode.toDataURL(url, { errorCorrectionLevel: "H", type: "image/png", margin: 2 });
    const base64 = dataUrl.split(",")[1];
    const imgBuf = Buffer.from(base64, "base64");

    const doc = new PDFDocument({ size: "A4", margin: 72 });
    const chunks = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => {
      const pdfBuf = Buffer.concat(chunks);
      const fname = `qr_${type}_${id || 'all'}.pdf`;
      res.setHeader("Content-Disposition", `attachment; filename="${fname}"`);
      res.setHeader("Content-Type", "application/pdf");
      res.send(pdfBuf);
    });

    // Title
    doc.fontSize(18).text(`QR Code - ${type}${id ? ` (${id})` : ""}`, { align: "center" });
    doc.moveDown(1.5);

    // Center the image on the page
    const maxSize = 250;
    const x = (doc.page.width - maxSize) / 2;
    doc.image(imgBuf, x, doc.y, { fit: [maxSize, maxSize], align: "center" });
    doc.moveDown(1);

    doc.fontSize(10).fillColor("gray").text(url, { align: "center" });
    doc.end();
  } catch (err) {
    console.error("Generate QR PDF error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate QR PDF" });
  }
}

// export async function salesReport(req, res, next) {
//   try {
//     const { type, name, startDate, endDate } = req.query || {};
//     const start = startDate ? new Date(startDate) : null;
//     const end = endDate ? new Date(endDate) : null;

//     // Payments (invoices) -> bazaars / booths
//     const payments = await PaymentInvoice.find().lean();
//     const perBazaar = [];
//     const perPlatform = [];
//     // Aggregate payments by bazaar/platform name so we have one row per event
//     const bazaarAgg = new Map();
//     const platformAgg = new Map();
//     for (const p of payments) {
//       if (start && p.created_at && new Date(p.created_at) < start) continue;
//       if (end && p.created_at && new Date(p.created_at) > end) continue;
//       if (p.invoice_type === "Bazaar") {
//         const key = String(p.name || "Unknown");
//         const cur = bazaarAgg.get(key) || { id: null, name: key, tickets: 0, revenue: 0 };
//         cur.tickets += 1;
//         cur.revenue += Number(p.fee || 0);
//         bazaarAgg.set(key, cur);
//       } else if (p.invoice_type === "Booth" && p.status === "Paid") {
//         const key = String(p.company_name || p.name || "Unknown");
//         const cur = platformAgg.get(key) || { id: null, name: key, tickets: 0, revenue: 0 };
//         cur.tickets += 1;
//         cur.revenue += Number(p.fee || 0);
//         platformAgg.set(key, cur);
//       }
//     }

//     // Convert aggregates to arrays
//     for (const v of bazaarAgg.values()) perBazaar.push(v);
//     for (const v of platformAgg.values()) perPlatform.push(v);

//     // Trips revenue from Trip.price * participants
//     const trips = await Trip.find().lean();
//     const perTrip = [];
//     for (const t of trips) {
//       if (start && t.startTime && new Date(t.startTime) < start) continue;
//       if (end && t.startTime && new Date(t.startTime) > end) continue;
//       const qty = Array.isArray(t.confirmed_participants) ? t.confirmed_participants.length : 0;
//       const rev = (Number(t.price || 0) * qty) || 0;
//       perTrip.push({ id: t._id, name: t.name, tickets: qty, revenue: rev });
//     }

//     // Workshops and gyms: no payment model available; include zeros
//     const workshops = await workShop.find().lean();
//     const perWorkshop = [];
//     for (const w of workshops) {
//       if (start && w.startDate && new Date(w.startDate) < start) continue;
//       if (end && w.startDate && new Date(w.startDate) > end) continue;
//       const qty = Array.isArray(w.confirmed_participants) ? w.confirmed_participants.length : 0;
//       perWorkshop.push({ id: w._id, name: w.name, tickets: qty, revenue: qty * w.price });
//     }

//     const gym_sessions = await GymSession.find().lean();
//     const perGym = [];
//     for (const g of gym_sessions) {
//       if (start && g.dateTime && new Date(g.dateTime) <= start) continue;
//       if (end && g.dateTime && new Date(g.dateTime) >= end) continue;
//       const qty = Array.isArray(g.participants) ? g.participants.length : 0;
//       perWorkshop.push({ id: g._id, name: g.type, tickets: qty, revenue: 0 });
//     }

//     // compute totals from lists
//     const computeMoneyTotals = (list) => ({ items: list.reduce((s,x)=>s+(x.tickets||0),0), revenue: list.reduce((s,x)=>s+(x.revenue||0),0) });

//     const filterByName = (list, name) => {
//       if (!name) return list;
//       const exact = new RegExp(`^${escapeRegex(name)}$`, "i");
//       const partial = new RegExp(escapeRegex(name), "i");
//       const exactMatches = list.filter((x) => exact.test(x.name));
//       if (exactMatches.length > 0) return exactMatches;
//       return list.filter((x) => partial.test(x.name));
//     };

//     const filterByGymType = (list, name) => {
//       if (!name) return list;
//       const exact = new RegExp(`^${escapeRegex(name)}$`, "i");
//       const partial = new RegExp(escapeRegex(name), "i");
//       const exactMatches = list.filter((x) => exact.test(x.type));
//       if (exactMatches.length > 0) return exactMatches;
//       return list.filter((x) => partial.test(x.type));
//     };

//     if (type && type !== "all") {
//       if (type === "bazaar") {
//         const rows = name ? filterByName(perBazaar, name) : perBazaar;
//         return res.json({ totals: { bazaars: computeMoneyTotals(rows) }, perEvent: { bazaars: rows } });
//       }
//       if (type === "platform") {
//         const rows = name ? filterByName(perPlatform, name) : perPlatform;
//         return res.json({ totals: { platformBooths: computeMoneyTotals(rows) }, perEvent: { platformBooths: rows } });
//       }
//       if (type === "trip") {
//         const rows = name ? filterByName(perTrip, name) : perTrip;
//         return res.json({ totals: { trips: computeMoneyTotals(rows) }, perEvent: { trips: rows } });
//       }
//       if (type === "workshop") {
//         const rows = name ? filterByName(perWorkshop, name) : perWorkshop;
//         return res.json({ totals: { workshops: computeMoneyTotals(rows) }, perEvent: { workshops: rows } });
//       }
//       if (type === "gymSession") {
//         const rows = name ? filterByGymType([perGym, name]) : perGym;
//         return res.json({ totals: { gymSessions: computeMoneyTotals(rows) }, perEvent: { gymSessions: rows } });
//       }
//     }

//     const totals = {
//       bazaars: computeMoneyTotals(perBazaar),
//       platformBooths: computeMoneyTotals(perPlatform),
//       trips: computeMoneyTotals(perTrip),
//       workshops: computeMoneyTotals(perWorkshop),
//       gymSessions: computeMoneyTotals(perGym),
//     };
//     totals.overallRevenue = totals.bazaars.revenue + totals.platformBooths.revenue + totals.trips.revenue + totals.workshops.revenue;

//     return res.json({ totals, perEvent: { bazaars: perBazaar, platformBooths: perPlatform, trips: perTrip, workshops: perWorkshop, gymSessions: perGym } });
//   } catch (err) {
//     next(err);
//   }
// }

export async function salesReport(req, res, next) {
  const trips = await Trip.find({});
  const workshops = await workShop.find({});
  const bazaars = await Bazaar.find({});
  const bazaar_invoices = await PaymentInvoice.find({invoice_type: "Bazaar", status: "Paid"});
  const booths = await PlatformApplication.find({status: "approved"});
  const booth_invoices = await PaymentInvoice.find({invoice_type: "Booth", status: "Paid"});
  const gyms = await GymSession.find({});
  const conferences = await conference.find({});

  const trip_sales = [];
  for(const trip of trips){
    trip_sales.push({ type: "Trip", name: trip.name, start: trip.startTime, end: trip.endTime, attendees: trip.confirmed_participants, revenue: trip.confirmed_participants * trip.price });
  }

  const workshop_sales = [];
  for(const workshop of workshops){
    workshop_sales.push({ type: "Workshop", name: workshop.name, start: workshop.startTime, end: workshop.endTime, attendees: workshop.confirmed_participants, revenue: workshop.confirmed_participants * workshop.price });
  }

  const bazaar_sales = [];
  for(const bazaar of bazaars){
    bazaar_sales.push({ type: "Bazaar", name: bazaar.name, start: bazaar.start_date, end: bazaar.end_date, attendees: "-", revenue: 0 });
  }
  for (const invoice of bazaar_invoices) {
    const row = bazaar_sales.find(b => b.name === invoice.name);
    if (row) {
      row.revenue += Number(invoice.fee) || 0;
    }
  }
  
  const booth_sales = [];
  for(const booth of booths){
    booth_sales.push({ type: "Platform Booth", name: booth.name, start: booth.start_date, end: booth.end_date, attendees: "-", revenue: 0 });
  }
  for (const invoice of booth_invoices) {
    const row = booth_sales.find(b => b.name === invoice.name);
    if (row) {
      row.revenue += Number(invoice.fee) || 0;
    }
  }

  const gym_sales = [];
  for(const gym of gyms){
    gym_sales.push({ type: "Gym Session", name: gym.type, start: gym.dateTime, end: gym.dateTime, attendees: gym.participants, revenue: 0 });
  }

  const conference_sales = [];
  for(const conference of conferences){
    conference_sales.push({ type: "Conference", name: conference.name, start: conference.startDate, end: conference.endDate, attendees: "-", revenue: 0 });
  }

  return res.status(200).json({ Trips: trip_sales, Workshops: workshop_sales, Bazaars: bazaar_sales, Booths: booth_sales, Gyms: gym_sales, Conferences: conference_sales });

}

export async function nameSuggestions(req, res, next) {
  try {
    const { q, type } = req.query || {};
    if (!q || q.length < 2) return res.json({ suggestions: [] });
    const regex = new RegExp(q, "i");
    const suggestions = [];

    // Search bazaars
    if (!type || type === "bazaar") {
      const baz = await Bazaar.find({ name: regex }).limit(8).lean();
      for (const b of baz) suggestions.push({ id: b._id, name: b.name, eventType: "bazaar" });
    }

    // platform
    if (!type || type === "platform") {
      const plat = await PlatformApplication.find({ $or: [{ name: regex }, { company_name: regex }] }).limit(8).lean();
      for (const p of plat) suggestions.push({ id: p._id, name: p.name || p.company_name, eventType: "platform" });
    }

    // trips
    if (!type || type === "trip") {
      const tr = await Trip.find({ name: regex }).limit(8).lean();
      for (const t of tr) suggestions.push({ id: t._id, name: t.name, eventType: "trip" });
    }

    // workshops
    if (!type || type === "workshop") {
      const ws = await workShop.find({ name: regex }).limit(8).lean();
      for (const w of ws) suggestions.push({ id: w._id, name: w.name, eventType: "workshop" });
    }

    // gyms
    if (!type || type === "gymSession") {
      const gy = await GymSession.find({ location: regex }).limit(8).lean();
      for (const g of gy) suggestions.push({ id: g._id, name: g.location, eventType: "gymSession" });
    }

    return res.json({ suggestions });
  } catch (err) {
    next(err);
  }
}

// Export registrations for a given event (type & id). Excludes conferences.
export async function exportRegistrations(req, res, next) {
  try {
    const { type, id } = req.query || {};
    if (!type) return res.status(400).json({ error: "type is required" });
    
    console.log("Export registrations - type:", type, "id:", id);
    
    // Load event(s) by type. If id provided, export for that event; otherwise export across all events of that type
    let rows = [];
    if (type === "bazaar") {
      const bazaars = id ? [await Bazaar.findById(id).lean()] : await Bazaar.find({ archived: { $ne: true } }).lean();
      for (const b of bazaars) {
        if (!b) continue;
        if (Array.isArray(b.attendees)) {
          for (const att of b.attendees) {
            const names = Array.isArray(att.names) ? att.names : [];
            const emails = Array.isArray(att.emails) ? att.emails : [];
            for (let i = 0; i < names.length; i++) {
              rows.push({ eventName: b.name || "", name: names[i] || "", email: emails[i] || "", vendor: att.company_name || "" });
            }
          }
        }
      }
    } else if (type === "platform" || type === "platformBooth") {
      const plats = id ? [await PlatformApplication.findById(id).lean()] : await PlatformApplication.find({ archived: { $ne: true } }).lean();
      console.log("Found platform applications:", plats.length);
      for (const p of plats) {
        if (!p) continue;
        const names = Array.isArray(p.names) ? p.names : [];
        const emails = Array.isArray(p.emails) ? p.emails : [];
        for (let i = 0; i < names.length; i++) rows.push({ eventName: p.name || p.company_name || "", name: names[i] || "", email: emails[i] || "", company: p.company_name || "" });
      }
    } else if (type === "trip") {
      const trips = id ? [await Trip.findById(id).lean()] : await Trip.find({ archived: { $ne: true } }).lean();
      for (const t of trips) {
        if (!t) continue;
        const part = Array.isArray(t.participants) ? t.participants : [];
        for (const p of part) rows.push({ eventName: t.name || "", name: p.first_name || p.name || "", email: p.email || "", id: p._id || p.id || "" });
      }
    } else if (type === "workshop") {
      const workshops = id ? [await workShop.findById(id).lean()] : await workShop.find({ archived: { $ne: true } }).lean();
      for (const w of workshops) {
        if (!w) continue;
        const att = Array.isArray(w.attendees) ? w.attendees : [];
        for (const a of att) rows.push({ eventName: w.name || "", name: a.first_name || a.name || "", email: a.email || "", id: a._id || a.id || "" });
      }
    } else if (type === "gymSession") {
      const gyms = id ? [await GymSession.findById(id).lean()] : await GymSession.find({ archived: { $ne: true } }).lean();
      for (const g of gyms) {
        if (!g) continue;
        const part = Array.isArray(g.participants) ? g.participants : [];
        for (const p of part) rows.push({ eventName: g.location || String(g._id), name: p.first_name || p.name || "", email: p.email || "", id: p._id || p.id || "" });
      }
    } else {
      return res.status(400).json({ error: "Unsupported type or conferences are excluded" });
    }

    console.log(`Exporting ${rows.length} registrations for type: ${type}`);

    // Build Excel workbook
    const wb = new Workbook();
    const ws = wb.addWorksheet("Registrations");

    // Columns: include Event Name for multi-event exports
    ws.columns = [
      { header: "Event", key: "eventName", width: 36 },
      { header: "Name", key: "name", width: 34 },
      { header: "Email", key: "email", width: 40 },
      { header: "Extra", key: "extra", width: 30 },
    ];

    for (const r of rows) {
      ws.addRow({ 
        eventName: r.eventName || "", 
        name: r.name || "", 
        email: r.email || "", 
        extra: r.vendor || r.company || "" 
      });
    }

    const buf = await wb.xlsx.writeBuffer();
    const fname = `registrations_${type}_${id || 'all'}.xlsx`;
    res.setHeader("Content-Disposition", `attachment; filename="${fname}"`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    console.log("Successfully generated Excel file with", rows.length, "rows");
    return res.send(Buffer.from(buf));
  } catch (err) {
    console.error("Export registrations error:", err);
    return res.status(500).json({ error: err.message || "Failed to export registrations" });
  }
}

// Generate a QR code PNG for an event registration URL (for external visitors)
export async function generateEventQr(req, res, next) {
  try {
    const { type, id } = req.query || {};
    if (!type) return res.status(400).json({ error: "type is required" });
    // build a URL that the QR will encode; frontend handles visitor registration route
    // If id omitted, encode a generic registration URL for the type
    const url = id
      ? `http://localhost:5173/visitor-register?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`
      : `http://localhost:5173/visitor-register?type=${encodeURIComponent(type)}`;
    
    const dataUrl = await QRCode.toDataURL(url, { errorCorrectionLevel: "H", type: "image/png", margin: 2 });
    // dataUrl is like 'data:image/png;base64,...'
    const base64 = dataUrl.split(",")[1];
    const imgBuf = Buffer.from(base64, "base64");
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Content-Disposition", `inline; filename="qr_${type}_${id || 'event'}.png"`);
    return res.send(imgBuf);
  } catch (err) {
    console.error("Generate QR error:", err);
    return res.status(500).json({ error: err.message || "Failed to generate QR code" });
  }
}
