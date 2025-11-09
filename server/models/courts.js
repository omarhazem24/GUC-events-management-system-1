import mongoose from "mongoose";


const courtSchema = new mongoose.Schema({
	type: {
		type: String,
		enum: ['Football', 'Tennis', 'Basketball'],
		required: true
	},
	courtNumber: {
		type: Number,
		required: true,
		// Unique per type: compound index below
	},
	availability: {
		type: Date,
		required: true
	},
	booked: {
		type: String,
		default: ''
	}
});

// Ensure (type, courtNumber, availability) is unique
courtSchema.index({ type: 1, courtNumber: 1, availability: 1 }, { unique: true });

export const court = mongoose.model('Court', courtSchema);
