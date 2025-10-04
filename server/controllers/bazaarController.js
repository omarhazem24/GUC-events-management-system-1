import { Bazaar, Attendee } from "../models/bazaar.js";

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