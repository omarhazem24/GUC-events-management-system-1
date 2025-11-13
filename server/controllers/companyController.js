import {Company} from "../models/company.js";
import path from "path";

export async function UploadCompanyVerificationDocs(req, res, next) {
  try {
    const vendorId = req.params.vendorId;

    const taxCardFile = req.files?.tax_card?.[0] || null;
    const logoFile    = req.files?.logo?.[0] || null;

    let company = await Company.findOne({ vendor_id: vendorId });

    const update = {
      name: req.body.name,
    };
    if (taxCardFile) update.tax_card = taxCardFile.path;
    if (logoFile) update.logo = logoFile.path;

    if (!company) {
      company = await Company.create({
        vendor_id: vendorId,
        ...update,
      });
    } else {
      company = await Company.findOneAndUpdate(
        { vendor_id: vendorId },
        update,
        { new: true }
      );
    }

    return res.status(201).json(company);
  } catch (error) {
    next(error);
  }
}