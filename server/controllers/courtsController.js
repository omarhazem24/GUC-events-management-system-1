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
    // prefer authenticated user info, fallback to body
    const regId = req.user?.reg_id || req.body?.reg_id;
    const firstName = req.user?.first_name || req.body?.first_name || '';
    const lastName = req.user?.last_name || req.body?.last_name || '';
    const name = `${firstName} ${lastName}`.trim();

    if (!courtId) return res.status(400).json({ error: 'Court id is required' });
    if (!regId) return res.status(400).json({ error: 'User GUC id (reg_id) is required to book a court' });

    // check existing court
    const court = await Court.findById(courtId);
    if (!court) return res.status(404).json({ error: 'Court not found' });

    // if already booked by someone else, prevent double-booking
    // support legacy string value or new object format
    // determine if court is currently booked
    const bookedExists = (() => {
      if (!court.booked) return false; // null/undefined/empty string are falsy
      if (typeof court.booked === 'object') return Boolean(court.booked.reg_id);
      if (typeof court.booked === 'string') return court.booked.trim() !== '';
      return true;
    })();

    if (bookedExists) {
      // if booked using new object format and has reg_id, compare
      if (typeof court.booked === 'object' && court.booked.reg_id) {
        if (String(court.booked.reg_id) !== String(regId)) {
          console.warn(`Book attempt by reg_id=${regId} failed; already booked by reg_id=${court.booked.reg_id}`);
          return res.status(409).json({ error: 'Court already booked', booked: court.booked });
        }
      } else {
        // legacy non-empty string value -> treat as booked
        console.warn(`Book attempt by reg_id=${regId} failed; already booked (legacy) by=${court.booked}`);
        return res.status(409).json({ error: 'Court already booked', booked: court.booked });
      }
    }

    // set booked to the user's name and reg_id
    const bookObj = { name, reg_id: regId, bookedAt: new Date() };
    const updated = await Court.findByIdAndUpdate(courtId, { booked: bookObj }, { new: true });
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
