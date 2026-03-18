const mongoose = require("mongoose");

const rsvpSchema = new mongoose.Schema({
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    attending: { type: String, enum: ["yes", "no"], required: true },
    submittedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("RSVP", rsvpSchema);
