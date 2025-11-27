import { Application } from "../models/application.js";
import { Bazaar } from "../models/bazaar.js";
import { PlatformApplication } from "../models/platformBooth.js";
import File from "../models/file.js";
import { formatFileResponse, persistUploadedFiles } from "../config/fileService.js";
import { sendNotificationEmail, sendQRCodeEmail } from "../utility.js";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";
import { notification } from "../models/notifications.js";

const { user } = await import("../models/user.js");

export async function createBazaar(req, res, next) {
  try {
    const bazaar = await Bazaar.create(req.body);
    // Notify Students/Staff/TA/Professors/Events Office about new bazaar
    try {
      const recipients = await user.find({ role: { $in: ["Student", "Staff", "TA", "Professor", "Events Office"] } }).lean();
      const title = `New Bazaar: ${bazaar.name || "Bazaar"}`;
      const message = `A new bazaar (${bazaar.name || "Bazaar"}) was added. Check it out.`;
      for (const r of recipients) {
        await notification.findOneAndUpdate(
          { email: r.email },
          { $push: { notifications: { title, message, read: false, createdAt: new Date() } } },
          { upsert: true, new: true }
        );
      }
    } catch (notifErr) {
      console.error("Failed to send bazaar notifications:", notifErr);
    }

    res.status(201).json({
      message: "Bazaar created successfully.",
      bazaar,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateBazaar(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await Bazaar.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updated) return res.status(404).json({ message: "Bazaar not found" });

    res.status(200).json({
      message: "Bazaar updated successfully.",
      bazaar: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteBazaar(req, res, next) {
  try {
    const { id } = req.params;
    const deleted = await Bazaar.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ message: "Bazaar not found" });

    res.status(200).json({
      message: "Bazaar deleted successfully.",
    });
  } catch (err) {
    next(err);
  }
}

export async function viewBazaars(req, res, next) {
  try {
    const bazaars = await Bazaar.find().sort({ start_date: 1 }).lean();
    res.status(200).json({ bazaars });
  } catch (err) {
    next(err);
  }
}

export async function viewBazaar(req, res, next) {
  try {
    const { id } = req.params;
    const bazaar = await Bazaar.findById(id).lean();

    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    // For each attendee, try to fetch their Application to get document IDs if missing
    if (Array.isArray(bazaar.attendees)) {
      for (const attendee of bazaar.attendees) {
        // Check if attendee has ids (could be at attendee.ids or attendee.emails?.ids)
        const hasIds = (attendee.ids && Array.isArray(attendee.ids) && attendee.ids.length > 0) ||
                      (attendee.emails?.ids && Array.isArray(attendee.emails.ids) && attendee.emails.ids.length > 0);
        
        if (!hasIds && attendee.vendor_id) {
          const application = await Application.findOne({
            bazaar: id,
            vendor_id: attendee.vendor_id
          }).populate("ids").lean();
          
          if (application && Array.isArray(application.ids) && application.ids.length > 0) {
            // Ensure ids field exists at the correct level
            attendee.ids = application.ids.map(id => typeof id === 'object' ? id._id?.toString() || id.toString() : id.toString());
          }
        } else if (hasIds && Array.isArray(attendee.ids)) {
          // Ensure ids are strings
          attendee.ids = attendee.ids.map(id => id.toString());
        }
      }
    }

    res.status(200).json({ bazaar });
  } catch (err) {
    next(err);
  }
}


export async function applyBazaar(req, res, next) {
  try {
    const bazaar = await Bazaar.findById(req.params.id);
    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    let names = req.body.names;
    let emails = req.body.emails;

    if (req.body.participants) {
      const parsed = JSON.parse(req.body.participants);
      names = parsed.map(p => (p.name || "").trim());
      emails = parsed.map(p => (p.email || "").trim());
    } else {
      if (!Array.isArray(names) && typeof names === "string") names = [names];
      if (!Array.isArray(emails) && typeof emails === "string") emails = [emails];
    }

    if (!Array.isArray(names) || names.length < 1 || names.length > 5) {
      return res.status(400).json({ message: "Invalid names or emails" });
    }
    if (!Array.isArray(emails) || emails.length !== names.length) {
      return res.status(400).json({ message: "Invalid names or emails" });
    }

    const vendorId = req.body.vendor_id;
    if (!vendorId) return res.status(400).json({ message: "vendor_id is required" });

    const vendor = await user.findById(vendorId).lean();
    if (!vendor) return res.status(404).json({ message: "Vendor not found" });

    const application = await Application.create({
      bazaar: bazaar._id,
      bazaar_name: bazaar.name,
      vendor_id: vendorId,
      company_name: vendor.company_name || "",
      booth_size: req.body.booth_size,
      names,
      emails,
      ids: [],
    });

    let savedFiles = [];
    if (Array.isArray(req.files) && req.files.length) {
      savedFiles = await persistUploadedFiles(req.files, {
        ownerId: vendorId,
        relatedEntityType: "BazaarApplication",
        relatedEntityId: application._id,
        category: "Bazaar Attendee ID",
      });
      application.ids = savedFiles.map((doc) => doc._id);
      await application.save();
    }

    const response = await Application.findById(application._id).lean();

    return res.status(201).json({
      message: "Application submitted",
      application: response,
      documents: savedFiles.map(formatFileResponse),
    });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "You already applied for this bazaar" });
    next(err);
  }
}

export async function viewApplications(req, res, next) {
  try {
    const applications = await Application.find({
      vendor_id: req.params.id,
    }).lean();
    res.status(200).json({ applications });
  } catch (err) {
    next(err);
  }
}

export async function viewParticipatingBazaars(req, res, next) {
  try {
    const bazaars = await Bazaar.find({
      "attendees.vendor_id": req.params.id,
    }).lean();

    res.status(200).json({ bazaars });
  } catch (err) {
    next(err);
  }
}

export async function applyPlatformBooth(req, res, next) {
  try {
    if (
      req.body.names.length < 1 ||
      req.body.names.length > 5 ||
      req.body.emails.length !== req.body.names.length
    ) {
      return res.status(400).json({ message: "Invalid names or emails" });
    }

    const vendor = await user.findById(req.body.vendor_id);

    const application = await PlatformApplication.create({
      name: req.body.name,
      vendor_id: req.body.vendor_id,
      company_name: vendor.company_name,
      booth_size: req.body.booth_size,
      names: req.body.names,
      emails: req.body.emails,
      ids: [],
      start_date: req.body.start_date,
      end_date: req.body.end_date,
      setup_duration: req.body.setup_duration,
      setup_location: req.body.setup_location,
    });

    let savedFiles = [];
    if (Array.isArray(req.files) && req.files.length) {
      savedFiles = await persistUploadedFiles(req.files, {
        ownerId: req.body.vendor_id,
        relatedEntityType: "PlatformApplication",
        relatedEntityId: application._id,
        category: "Booth Attendee ID",
      });
      application.ids = savedFiles.map((doc) => doc._id);
      await application.save();
    }

    res.status(201).json({
      message: "Application submitted",
      application: await PlatformApplication.findById(application._id).lean(),
      documents: savedFiles.map(formatFileResponse),
    });
  } catch (err) {
    next(err);
  }
}

export async function cancelParticipationRequest(req, res, next) {
  try {
    const { vendorId, bazaarId, flag, name } = req.query;
    
    if (flag === "booth") {
      if (!vendorId || !name) {
        return res.status(400).json({ message: "vendorId and name are required for booth cancellation" });
      }

      const platformBooth = await PlatformApplication.findOne({ vendor_id: vendorId, name });
      if (!platformBooth) return res.status(404).json({ message: "Application not found" });
      if (platformBooth.status !== "pending")
        return res.status(400).json({ message: "Only pending requests can be cancelled" });

      await PlatformApplication.findByIdAndDelete(platformBooth._id);
      return res.status(200).json({ message: "Participation request cancelled successfully" });
    }

    if (!vendorId || !bazaarId) {
      return res.status(400).json({ message: "vendorId and bazaarId are required for bazaar cancellation" });
    }

    const applicationRecord = await Application.findOne({ bazaar: bazaarId, vendor_id: vendorId });
    if (!applicationRecord) return res.status(404).json({ message: "Application not found" });

    const bazaar = await Bazaar.findById(bazaarId);
    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    if (applicationRecord.status !== "pending")
      return res.status(400).json({ message: "Only pending requests can be cancelled" });

    await Application.findByIdAndDelete(applicationRecord._id);
    return res.status(200).json({ message: "Participation request cancelled successfully" });
  } catch (err) {
    return next(err);
  }
}


export async function requestVendorParticipation(req, res, next) {
  try {
    const { id } = req.params;
    const { vendor_id, booth_size, names, emails } = req.body;

    const bazaar = await Bazaar.findById(id);
    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    const existing = bazaar.attendees.find((a) => a.vendor_id === vendor_id);
    if (existing)
      return res
        .status(400)
        .json({ message: "Vendor has already submitted a request." });

    bazaar.attendees.push({
      vendor_id,
      booth_size,
      names,
      emails,
      status: "Pending",
    });

    bazaar.attendee_count = bazaar.attendees.length;

    await bazaar.save();

    res.status(201).json({
      message: "Vendor participation request submitted successfully.",
      attendees: bazaar.attendees,
    });
  } catch (err) {
    next(err);
  }
}

export async function viewVendorRequests(req, res, next) {
  try {
    const { id } = req.params;
    const bazaar = await Bazaar.findById(id).lean();

    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    res.status(200).json({
      vendors: bazaar.attendees || [],
    });
  } catch (err) {
    next(err);
  }
}

export async function handleVendorRequest(req, res, next) {
  try {
    const { bazaarId, vendorId } = req.params;
    const { action, remarks } = req.body;

    const bazaar = await Bazaar.findById(bazaarId);
    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    const vendor = bazaar.attendees.find((a) => a.vendor_id === vendorId);
    if (!vendor)
      return res
        .status(404)
        .json({ message: "Vendor not found in this bazaar" });

    if (action === "accept") vendor.status = "Accepted";
    else if (action === "reject") vendor.status = "Rejected";
    else
      return res
        .status(400)
        .json({ message: "Invalid action, must be 'accept' or 'reject'." });

    vendor.remarks = remarks || "";
    vendor.decisionDate = new Date();

    await bazaar.save();

    res.status(200).json({
      message: `Vendor ${action}ed successfully.`,
      vendor,
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllApplications(req, res, next) {
  try {
    const bazaar_records = await Application.find().populate("ids").lean();
    const booth_records = await PlatformApplication.find().populate("ids").lean();
    const all_records = [...bazaar_records, ...booth_records];
    res.status(200).json(all_records);
  } catch (err) {
    next(err);
  }
}

export async function acceptApplication(req, res, next) {
  try {
    const app = await Application.findByIdAndUpdate(
      req.params.id,
      { status: "approved" },
      { new: true }
    );
    if (!app) return res.status(404).json({ message: "Application not found" });

    const bazaar = await Bazaar.findById(app.bazaar);
    if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

    if (!Array.isArray(bazaar.attendees)) bazaar.attendees = [];

    if (bazaar.attendees.some(a => a.vendor_id === app.vendor_id)) {
      return res.status(409).json({ message: "Vendor already added to attendees" });
    }

    bazaar.attendees.push({
      vendor_id: app.vendor_id,
      company_name: app.company_name, 
      booth_size: app.booth_size,
      names: app.names,
      emails: app.emails,
      ids: Array.isArray(app.ids) ? app.ids.map(id => id.toString()) : [],
      status: "Accepted",
      requestDate: app.submitted_at,
    });

    bazaar.attendee_count = bazaar.attendees.length;

    await bazaar.save();

    const vendor = await user
      .findById(app.vendor_id)
      .select("email")
      .lean();

    if (!vendor?.email) {
      return res.status(404).json({ message: "Vendor user not found or has no email" });
    }

    sendNotificationEmail(vendor.email, true);

    const QRs = await createAttendeeQRCodes(1, app.bazaar, app.vendor_id);
    sendQRCodeEmail(vendor.email, QRs);

    return res.status(200).json(app);
  } catch (err) {
    next(err);
  }
}

export async function acceptBoothApplication(req, res, next) {
  try {
    const records = await PlatformApplication.findByIdAndUpdate(req.params.id, {
      status: "approved",
    });

    const vendor = await user
      .findById(records.vendor_id)
      .select("email")
      .lean();

    if (!vendor?.email) {
      return res.status(404).json({ message: "Vendor user not found or has no email" });
    }

    sendNotificationEmail(vendor.email, true);

    const QRs = await createAttendeeQRCodes(0, records._id, records.vendor_id);
    console.log("Generated QR Codes 2222:", QRs);
    sendQRCodeEmail(vendor.email, QRs);

    res.status(200).json(records);
  } catch (err) {
    next(err);
  }
}

export async function rejectApplication(req, res, next) {
  try {
    const records = await Application.findByIdAndUpdate(req.params.id, {
      status: "rejected",
    });

    const vendor = await user
      .findById(records.vendor_id)
      .select("email")
      .lean();

    if (!vendor?.email) {
      return res.status(404).json({ message: "Vendor user not found or has no email" });
    }

    sendNotificationEmail(vendor.email, false);

    res.status(200).json(records);
  } catch (err) {
    next(err);
  }
}

export async function rejectBoothApplication(req, res, next) {
  try {
    const records = await PlatformApplication.findByIdAndUpdate(req.params.id, {
      status: "rejected",
    });
    const vendor = await user
      .findById(records.vendor_id)
      .select("email")
      .lean();

    if (!vendor?.email) {
      return res.status(404).json({ message: "Vendor user not found or has no email" });
    }

    sendNotificationEmail(vendor.email, false);
    res.status(200).json(records);
  } catch (err) {
    next(err);
  }
}

export async function viewPlatformApplications(req, res, next) {
  try {
    const applications = await PlatformApplication.find({
      vendor_id: req.params.id,
    }).lean();
    res.status(200).json({ applications });
  } catch (err) {
    next(err);
  }
}

export async function createAttendeeQRCodes(tag, id, vendor_id) {
  try {
    let bazaar = null;
    let application = null;
    let booth = null;
    if (tag === 1) {
      bazaar = await Bazaar.findById(id);
      application = await Application.findOne({ bazaar: id, vendor_id,  status: "approved" });
    } else if (tag === 0) {
      booth = await PlatformApplication.findOne({ vendor_id, status: "approved" });
    }

    console.log("Creating QR codes for vendor_id:", vendor_id);
    console.log("Bazaar found:", bazaar);
    console.log("Application found:", application);
    console.log("Booth found:", booth);

    if (!application && !booth) {
      throw new Error("No approved participation found for the given vendor.");
    }

    const attendee_names = application ? application.names : booth.names;
    const eventName = bazaar ? bazaar.name : booth.name ? booth.name : "Platform Booth";

    const qrCodes = [];

    console.log("Generating QR codes for:", attendee_names);

    // for (const name of attendee_names) {
    //   const qrData = {
    //     name,
    //     vendor_id,
    //     eventName,
    //   };

    //   const qr = await QRCode.toDataURL(JSON.stringify(qrData));
    //   qrCodes.push({ name, qr });
    // }
    const qr = await QRCode.toDataURL("https://www.guc.edu.eg/");
    qrCodes.push({ eventName, qr });

    console.log("Generated QR codes:", qrCodes);
    return qrCodes;
  } catch (err) {
    console.error(err);
    throw err;
  }
}

export async function generateAttendeePDF(qrCodes) {
  const doc = new PDFDocument({ size: "A4", margin: 36 });

  qrCodes.forEach((a, i) => {
    doc.fontSize(14).text(a.name, { align: "center" });
    doc.image(a.qr, {
      fit: [150, 150],
      align: "center",
      valign: "center"
    });
    doc.moveDown(2);
  });

  doc.end();
  console.log("PDF generation completed.");
  return doc;
}
