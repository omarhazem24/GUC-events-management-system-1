import { Bazaar, Attendee } from "../models/bazaar.js";
import { Application } from "../models/application.js";
import { PlatformApplication } from "../models/platformBooth.js";

// Event Office
export async function createBazaar(req, res, next) {
    //const{ value, error} = Bazaar.validate(req.body);
    try{
        //if (error) return res.status(400).json({message: error.details[0].message});
        const obj = await Bazaar.create(req.body);
        res.status(201).json({bazaar: obj});
    }
    catch(err){
        next(err);
    }
}

export async function updateBazaar(req, res, next) {
    try{
        //Validation should be added with JOI later
        //const {value, error} = await Bazaar.validate(req.body);
        //console.log(req.body);
        //console.log(value);
        const value = req.body;
        //if (error) return res.status(400).json({message: error.details[0].message});
        const obj = await Bazaar.findByIdAndUpdate(req.params.id, value, {new: true});
        if (!obj) return res.status(404).json({message: "Bazaar not found"});
        return res.status(200).json({bazaar: obj});
    }
    catch(err){
        next(err);
    }
}

export async function deleteBazaar(req, res, next) {
    try{
        const obj = await Bazaar.findByIdAndDelete(req.params.id);
        if (!obj) return res.status(404).json({message: "Bazaar not found"});
        return res.status(200).json({message: "Bazaar deleted"});
    }
    catch(err){
        next(err);
    }
}

//Vendor

export async function viewBazaar(req, res, next) {
    try{
        const bazaar = await Bazaar.findById(req.params.id).lean();
        if (!bazaar) return res.status(404).json({message: "Bazaar not found"});
        return res.status(200).json({bazaar});
    }
    catch(err){
        next(err);
    }
}

export async function viewBazaars(req, res, next) {
    try{
        const bazaars = await Bazaar
        .find()
        .sort({start_date: 1})
        .lean();

        res.status(200).json({bazaars});
    }
    catch(err){
        next(err);
    }
}

export async function applyBazaar(req, res, next) {
    try {
        const bazaar = await Bazaar.findById(req.params.id);
        if (!bazaar) return res.status(404).json({ message: "Bazaar not found" });

        if (bazaar.registration_deadline && new Date() > bazaar.registration_deadline) {
            return res.status(400).json({ message: "Registration deadline has passed" });
        }

        if (req.body.names.length < 1 || req.body.names.length > 5 || req.body.emails.length !== req.body.names.length) {
            return res.status(400).json({ message: "Invalid names or emails" });
        }

        const application = await Application.create({
            bazaar: bazaar._id,
            vendor_id: req.body.vendor_id,
            booth_size: req.body.booth_size,
            names: req.body.names,
            emails: req.body.emails,
        });

        res.status(201).json({ message: "Application submitted", application });
    }
    catch (err) {
        next(err);
    }
}

export async function viewApplications(req, res, next) {
    try {
        const applications = await Application.find({ vendor_id: req.params.id }).lean();
        res.status(200).json({ applications });
    }
    catch (err) {
        next(err);
    }
}

export async function viewParticipatingBazaars(req, res, next) {
    try {
        const bazaars = await Bazaar
            .find({ "attendees.vendor_id": req.params.id })
            .lean();

        res.status(200).json({ bazaars });
    } catch (err) {
        next(err);
    }
}

export async function applyPlatformBooth(req, res, next) {
    try {
        if (req.body.names.length < 1 || req.body.names.length > 5 || req.body.emails.length !== req.body.names.length) {
            return res.status(400).json({ message: "Invalid names or emails" });
        }
        const application = await PlatformApplication.create({
            name: req.body.name,
            vendor_id: req.body.vendor_id,
            booth_size: req.body.booth_size,
            names: req.body.names,
            emails: req.body.emails,
            start_date: req.body.start_date,
            end_date: req.body.end_date,
            setup_duration: req.body.setup_duration,
            setup_location: req.body.setup_location,
        });
        res.status(201).json({ message: "Application submitted", application });
    }
    catch (err) {
        next(err);
    }
}

export async function viewPlatformApplications(req, res, next) {
    try {
        const applications = await PlatformApplication.find({ vendor_id: req.params.id }).lean();
        res.status(200).json({ applications });
    }
    catch (err) {
        next(err);
    }
}