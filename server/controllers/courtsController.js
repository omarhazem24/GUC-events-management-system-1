// Get court by ID
exports.getCourtById = async (req, res) => {
  try {
    const { id } = req.params;
    const court = await Court.findById(id);
    if (!court) return res.status(404).json({ error: 'Court not found' });
    res.status(200).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
const Court = require('../models/courts');

// Get all courts
exports.getAllCourts = async (req, res) => {
  try {
    const courts = await Court.find();
    res.status(200).json(courts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get courts by type
exports.getCourtsByType = async (req, res) => {
  try {
    const { type } = req.params;
    const courts = await Court.find({ type });
    res.status(200).json(courts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new court
exports.createCourt = async (req, res) => {
  try {
    const court = new Court(req.body);
    await court.save();
    res.status(201).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Book a court (update booked field)
exports.bookCourt = async (req, res) => {
  try {
    const { id } = req.params;
    const { booked } = req.body;
    const court = await Court.findByIdAndUpdate(
      id,
      { booked },
      { new: true }
    );
    if (!court) return res.status(404).json({ error: 'Court not found' });
    res.status(200).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a court
exports.deleteCourt = async (req, res) => {
  try {
    const { id } = req.params;
    const court = await Court.findByIdAndDelete(id);
    if (!court) return res.status(404).json({ error: 'Court not found' });
    res.status(200).json(court);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
