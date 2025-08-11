const mongoose = require("mongoose");

const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: String,
    location: String,
    date: Date,
    coverImage: String,
    externalTicketLink: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Event", eventSchema);
