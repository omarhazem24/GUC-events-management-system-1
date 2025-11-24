import fs from "fs";
import path from "path";
import File from "../models/file.js";
import { uploadsDir } from "./upload.js";

const normalizeRelativePath = (absolutePath) => {
  const relative = path.relative(uploadsDir, absolutePath);
  return relative.split(path.sep).join("/");
};

const assertMeta = ({ ownerId, relatedEntityType, relatedEntityId, category }) => {
  if (!ownerId || !relatedEntityType || !relatedEntityId || !category) {
    throw new Error("Missing required metadata for file persistence");
  }
};

export const persistUploadedFile = async (file, meta) => {
  if (!file) return null;
  assertMeta(meta);

  const { ownerId, relatedEntityType, relatedEntityId, category } = meta;

  const doc = await File.create({
    filename: file.filename,
    originalName: file.originalname,
    path: normalizeRelativePath(file.path),
    owner: ownerId,
    relatedEntity: {
      entityType: relatedEntityType,
      entityId: relatedEntityId,
    },
    category,
    mimetype: file.mimetype,
    size: file.size,
  });

  return doc;
};

export const persistUploadedFiles = async (files = [], meta) => {
  if (!Array.isArray(files)) return [];
  const docs = await Promise.all(files.map((file) => persistUploadedFile(file, meta)));
  return docs.filter(Boolean);
};

export const formatFileResponse = (fileDoc) => {
  if (!fileDoc) return null;
  return {
    id: fileDoc._id?.toString(),
    filename: fileDoc.filename,
    originalName: fileDoc.originalName,
    category: fileDoc.category,
    mimetype: fileDoc.mimetype,
    size: fileDoc.size,
    uploadDate: fileDoc.uploadDate,
    createdAt: fileDoc.createdAt,
    updatedAt: fileDoc.updatedAt,
  };
};

export const resolveAbsolutePath = (fileDoc) => path.join(uploadsDir, fileDoc.path);

export const deleteFileRecord = async (fileDoc) => {
  if (!fileDoc) return;
  const absolutePath = resolveAbsolutePath(fileDoc);
  await File.deleteOne({ _id: fileDoc._id });
  try {
    await fs.promises.unlink(absolutePath);
  } catch (err) {
    if (err.code !== "ENOENT") throw err;
  }
};

export const streamFileToResponse = (res, fileDoc) => {
  const absolutePath = resolveAbsolutePath(fileDoc);
  return new Promise((resolve, reject) => {
    const stream = fs.createReadStream(absolutePath);
    stream.on("error", reject);
    res.setHeader("Content-Type", fileDoc.mimetype);
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(fileDoc.originalName)}"`
    );
    stream.pipe(res);
    stream.on("end", resolve);
  });
};

export const findFileById = (fileId) => File.findById(fileId);

export const listFiles = (criteria = {}) =>
  File.find(criteria).sort({ createdAt: -1 });
