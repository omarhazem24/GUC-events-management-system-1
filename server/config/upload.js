import crypto from "crypto";
import fs from "fs";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadsDir = path.resolve(__dirname, "../storage/uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const DEFAULT_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const DEFAULT_LIMITS = {fileSize: 5 * 1024 * 1024,};

const slugify = (value = "") =>
  value
    .toString()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase() || "file";

const generateUniqueName = (originalName = "") => {
  const ext = path.extname(originalName);
  const base = slugify(path.basename(originalName, ext));
  const random = crypto.randomBytes(6).toString("hex");
  return `${base}-${Date.now()}-${random}${ext}`;
};

const ensureSubDirectory = (subDir = "") => {
  const normalized = path.normalize(subDir).replace(/^(\.\.[\\/])+/, "");
  const fullPath = path.join(uploadsDir, normalized);
  fs.mkdirSync(fullPath, { recursive: true });
  return fullPath;
};

export const createUploader = ({
  allowedMimeTypes = DEFAULT_ALLOWED_MIME_TYPES,
  limits = DEFAULT_LIMITS,
  resolveDestination = () => "",
} = {}) => {
  const storage = multer.diskStorage({
    destination(req, file, cb) {
      try {
        const relativeDir = resolveDestination(req, file) || "";
        const absoluteDir = ensureSubDirectory(relativeDir);
        cb(null, absoluteDir);
      } catch (err) {
        cb(err);
      }
    },
    filename(req, file, cb) {
      cb(null, generateUniqueName(file.originalname));
    },
  });

  return multer({
    storage,
    limits,
    fileFilter(req, file, cb) {
      if (!allowedMimeTypes.length || allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "Unsupported file type"));
      }
    },
  });
};

const upload = createUploader();

export default upload;
