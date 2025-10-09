const mongoose = require("mongoose");

const profileSettingSchema = new mongoose.Schema(
  {
    partnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Partner",
      required: true,
    },
    restaurantName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    contactPerson: { type: String },
    password: { type: String, required: true }, // hash for production
  },
  { timestamps: true }
);

const ProfileSetting = mongoose.model("ProfileSetting", profileSettingSchema);

module.exports = ProfileSetting;
