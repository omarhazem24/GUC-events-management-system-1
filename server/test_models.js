import mongoose from "mongoose";
import { Bazaar } from "./models/bazaar.js";
import { PlatformApplication } from "./models/platformBooth.js";
import { Trip } from "./models/trips.js";
import { workShop } from "./models/workShop.js";
import { GymSession } from "./models/gymSessions.js";
import QRCode from "qrcode";
import PDFDocument from "pdfkit";

console.log("Bazaar:", Bazaar);
console.log("PlatformApplication:", PlatformApplication);
console.log("Trip:", Trip);
console.log("workShop:", workShop);
console.log("GymSession:", GymSession);
console.log("QRCode:", QRCode);
console.log("PDFDocument:", PDFDocument);
