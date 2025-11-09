import { court as Court } from "../models/courts.js";
// Get court by ID
export async function getByCourtId(req, res,next){
  try {
    const { id } = req.params;
    const court = await Court.findById(id);
    if (!court) return res.status(404).json({ error: 'Court not found' });
    res.status(200).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};


// Get all courts
export async function getAllCourts(req, res,next){
  try {
    const courts = await Court.find();
    res.status(200).json(courts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get courts by type
export async function getCourtsByType(req, res,next) {
  try {
    const { type } = req.params;
    const courts = await Court.find({ type });
    res.status(200).json(courts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new court
export async function createCourt(req, res,next){
  try {
    const court = new Court(req.body);
    await court.save();
    res.status(201).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Book a court (update booked field)
export async function bookCourt(req, res, next) {
  try {
    const courtId = req.params.id;
    // prefer authenticated user email, fallback to body
    const email = req.user?.email || req.body?.email;

    if (!courtId) return res.status(400).json({ error: 'Court id is required' });
    if (!email) return res.status(400).json({ error: 'User email is required to book a court' });

    // check existing court
    const court = await Court.findById(courtId);
    if (!court) return res.status(404).json({ error: 'Court not found' });

    // if already booked by someone else, prevent double-booking
    if (court.booked && String(court.booked) !== String(email)) {
      return res.status(409).json({ error: 'Court already booked' });
    }

    // set booked to the user's email
    const updated = await Court.findByIdAndUpdate(courtId, { booked: email }, { new: true });
    return res.status(200).json({ message: 'Court booked successfully', court: updated });
  } catch (err) {
    next(err);
  }
};

// Delete a court
export async function deleteCourt(req, res,next){
  try {
    const { id } = req.params;
    const court = await Court.findByIdAndDelete(id);
    if (!court) return res.status(404).json({ error: 'Court not found' });
    res.status(200).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
