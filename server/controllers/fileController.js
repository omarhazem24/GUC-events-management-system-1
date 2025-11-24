import File from "../models/file.js";
import {
  formatFileResponse,
  streamFileToResponse,
} from "../config/fileService.js";

export async function getFileMetadata(req, res, next) {
  try {
    const file = await File.findById(req.params.fileId).lean();
    if (!file) return res.status(404).json({ message: "File not found" });
    return res.status(200).json({ file: formatFileResponse(file) });
  } catch (error) {
    next(error);
  }
}

export async function downloadFile(req, res, next) {
  try {
    const file = await File.findById(req.params.fileId);
    if (!file) return res.status(404).json({ message: "File not found" });

    await streamFileToResponse(res, file);
  } catch (error) {
    next(error);
  }
}
