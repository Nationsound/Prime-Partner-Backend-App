// models/profileViewSchema.js
const mongoose = require("mongoose");

const profileViewSchema = new mongoose.Schema({
  partnerId: { type: String, required: true },
  viewDate: { type: Date, default: Date.now },
});

module.exports = mongoose.model("ProfileView", profileViewSchema);
