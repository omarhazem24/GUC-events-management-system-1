import { Company } from "../models/company.js";
import { formatFileResponse, persistUploadedFile } from "../config/fileService.js";

const persistCompanyDoc = (file, meta) =>
  file ? persistUploadedFile(file, meta) : null;

export async function UploadCompanyVerificationDocs(req, res, next) {
  try {
    const vendorId = req.params.vendorId;
    if (!vendorId) {
      return res.status(400).json({ message: "vendorId is required" });
    }

    const taxCardFile = req.files?.tax_card?.[0] || null;
    const logoFile = req.files?.logo?.[0] || null;

    let company = await Company.findOne({ vendor_id: vendorId });

    if (!company) {
      if (!req.body?.name) {
        return res.status(400).json({ message: "Company name is required" });
      }
      company = await Company.create({
        vendor_id: vendorId,
        name: req.body.name,
      });
    }

    const update = {};
    if (req.body?.name) update.name = req.body.name;

    const metaBase = {
      ownerId: vendorId,
      relatedEntityType: "Company",
      relatedEntityId: company._id,
    };

    const [taxDoc, logoDoc] = await Promise.all([
      persistCompanyDoc(taxCardFile, { ...metaBase, category: "Company Tax Card" }),
      persistCompanyDoc(logoFile, { ...metaBase, category: "Company Logo" }),
    ]);

    if (taxDoc) update.tax_card_file = taxDoc._id;
    if (logoDoc) update.logo_file = logoDoc._id;

    if (Object.keys(update).length > 0) {
      company = await Company.findByIdAndUpdate(company._id, update, {
        new: true,
        runValidators: true,
      });
    }

    const populated = await Company.findById(company._id)
      .populate(["tax_card_file", "logo_file"])
      .lean();

    return res.status(200).json({
      company: populated,
      documents: {
        tax_card: formatFileResponse(populated.tax_card_file),
        logo: formatFileResponse(populated.logo_file),
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function GetCompanyDocuments(req, res, next) {
  try {
    const vendorId = req.params.vendorId;
    if (!vendorId) {
      return res.status(400).json({ message: "vendorId is required" });
    }

    const company = await Company.findOne({ vendor_id: vendorId })
      .populate(["tax_card_file", "logo_file"])
      .lean();

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    return res.status(200).json({
      company,
      documents: {
        tax_card: formatFileResponse(company.tax_card_file),
        logo: formatFileResponse(company.logo_file),
      },
    });
  } catch (error) {
    next(error);
  }
}
