const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  booking_id: { type: String, required: true, unique: true },
  date: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ["Pending", "Paid", "In escrow", "Cancelled"], default: "Pending" },
  withdrawal_earnings: { type: String, default: "" },

  // 🆕 Relations
  partnerId: { type: mongoose.Schema.Types.ObjectId, ref: "Partner", required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true });

module.exports = mongoose.model("Booking", bookingSchema);
