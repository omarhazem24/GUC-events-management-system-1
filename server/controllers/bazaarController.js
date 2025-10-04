import { Bazaar, Attendee } from "../models/bazaar";

// Event Office
export async function createBazaar(req, res, next) {
    const{ val, error} = Bazaar.validate(req.body);
    try{
        if (error){ return res.status(400).json({message: error.details[0].message});}
        const obj = await Bazaar.create(req.body);
        req.status(201).json({bazaar: obj});
    }
    catch(err){
        next(err);
    }
}

export async function updateBazaar(req, res, next) {
    try{
        const {value, error} = Bazaar.validate(req.body);
        if (error){ return res.status(400).json({message: error.details[0].message});}
        const obj = await Bazaar.findByIdAndUpdate(req.params.name, value, {new: true});
        if (!obj){ return res.status(404).json({message: "Bazaar not found"});}
        return res.status(200).json({bazaar: obj});
    }
    catch(err){
        next(err);
    }
}

//Vendor

export async function viewBazaar(req, res, next) {
    try{
        const bazaar = await Bazaar.findById(req.params.name).lean();
        if (!bazaar){ return res.status(404).json({message: "Bazaar not found"});}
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
    try{
        const {value, error} = Attendee.validate(req.body);
        if (error){ return res.status(400).json({message: error.details[0].message});}
        const bazaar = await Bazaar.findById(req.params.name);
        if (!bazaar){ return res.status(404).json({message: "Bazaar not found"});}
        if (bazaar.registration_deadline && new Date() > bazaar.registration_deadline) {
            return res.status(400).json({ message: "Registration is closed" });
        }
        const { attendees, boothSize } = req.body;

        if (!Array.isArray(attendees) || attendees.length === 0 || attendees.length > 5) {
        return res.status(400).json({ message: "Provide 1–5 attendees" });
        }

        const appDoc = await Application.create({
        bazaar: bazaar._id,
        attendees,
        boothSize 
        });

        return res.status(201).json({ applicationId: appDoc._id });

    }
    catch(err){
        next(err);
    }
}
