import mongoose from "mongoose";

export const fav_list_schema = new mongoose.Schema({
  event_type: {
    type: String,
    enum: [
      "Bazaar",
      "Workshop",
      "Conference",
      "Gym Session",
      "Trip",
      "Platform Booth",
    ],
    required: true,
  },
  event_id: { type: String, required: true },
});

export const FavList = mongoose.model("FavList", fav_list_schema);
