import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

export const uploadsDir = path.resolve(__dirname, "../storage/uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    return cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    return cb(null, Date.now() + "-" + file.originalname); //naming convention, edit if you wanna change how files are named
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },   //file size limiter, should be 5mb
  fileFilter: (req, file, cb) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf", //dictates what kinds of files are allowed.
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("invalid file type."));
    }
  },
});



export default upload;