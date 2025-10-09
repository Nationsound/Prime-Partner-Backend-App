const ProfileSetting = require("../models/profileSettingSchema");

// Create or update profile setting (linked to partner)
const updateProfileSetting = async (req, res) => {
  try {
    const { restaurantName, email, phone, contactPerson, password } = req.body;
    const partnerId = req.user?.id || req.body.partnerId; // From auth middleware or frontend

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    if (!restaurantName || !email || !phone || !password) {
      return res.status(400).json({ message: "Required fields missing." });
    }

    // Find existing profile for this partner
    let profile = await ProfileSetting.findOne({ partnerId });

    if (profile) {
      // Update existing profile
      profile.restaurantName = restaurantName;
      profile.email = email;
      profile.phone = phone;
      profile.contactPerson = contactPerson;
      profile.password = password; // 🔒 Hash in production
      await profile.save();

      return res.status(200).json({ message: "Profile updated successfully", profile });
    }

    // Create new profile if not existing
    profile = new ProfileSetting({
      partnerId,
      restaurantName,
      email,
      phone,
      contactPerson,
      password, // 🔒 Hash in production
    });

    await profile.save();
    res.status(201).json({ message: "Profile created successfully", profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error updating profile" });
  }
};

// Get profile setting by partnerId
const getProfileSetting = async (req, res) => {
  try {
    const { partnerId } = req.query; // /api/profile-setting?partnerId=xxxx
    if (!partnerId) return res.status(400).json({ message: "Partner ID is required" });

    const profile = await ProfileSetting.findOne({ partnerId });
    if (!profile) return res.status(404).json({ message: "Profile not found" });

    res.status(200).json(profile);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching profile" });
  }
};

module.exports = {
  updateProfileSetting,
  getProfileSetting,
};
