const Restaurant = require("../models/restaurantSchema");
const cloudinary = require("../config/cloudinary");

// Create Profile
const createProfile = async (req, res) => {
  try {
    const {
      restaurantName, 
      address,
      openAt,
      closeAt,
      premiumTable,
      pricePerTable,
      description,
    } = req.body;

    // Get partnerId either from middleware or body
    const partnerId = req.partner?._id || req.body.partnerId;

    if (!partnerId) {
      return res.status(400).json({ error: "Partner ID is required" });
    }

    let photoUrl = "";
    let secondaryPhotoUrl = "";

    if (req.files?.restaurantPhoto) {
      const uploadRes = await cloudinary.uploader.upload(
        req.files.restaurantPhoto.tempFilePath,
        { folder: "restaurants" }
      );
      photoUrl = uploadRes.secure_url;
    }

    if (req.files?.secondaryPhoto) {
      const uploadRes2 = await cloudinary.uploader.upload(
        req.files.secondaryPhoto.tempFilePath,
        { folder: "restaurants" }
      );
      secondaryPhotoUrl = uploadRes2.secure_url;
    }

    const newRestaurant = new Restaurant({
      restaurantName,
      address,
      openAt,
      closeAt,
      premiumTable,
      pricePerTable,
      description,
      restaurantPhoto: photoUrl,
      secondaryPhoto: secondaryPhotoUrl,
      partnerId, // attach the partner here 👈
    });

    await newRestaurant.save();
    res.status(201).json(newRestaurant);
  } catch (err) {
    console.error("Create Profile Error:", err.message);
    res.status(500).json({ error: "Failed to create profile" });
  }
};

// Get All Profiles (optionally filter by partner)
const getProfiles = async (req, res) => {
  try {
    const { partnerId } = req.query;

    const query = partnerId ? { partnerId } : {};
    const restaurants = await Restaurant.find(query).populate("partnerId", "email");

    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profiles" });
  }
};

// Get Single Profile
const getProfileById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate("partnerId", "email");
    if (!restaurant) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch profile" });
  }
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const updates = req.body;

    if (req.files?.restaurantPhoto) {
      const uploadRes = await cloudinary.uploader.upload(
        req.files.restaurantPhoto.tempFilePath,
        { folder: "restaurants" }
      );
      updates.restaurantPhoto = uploadRes.secure_url;
    }

    if (req.files?.secondaryPhoto) {
      const uploadRes2 = await cloudinary.uploader.upload(
        req.files.secondaryPhoto.tempFilePath,
        { folder: "restaurants" }
      );
      updates.secondaryPhoto = uploadRes2.secure_url;
    }

    const restaurant = await Restaurant.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );

    if (!restaurant) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ error: "Failed to update profile" });
  }
};

// Delete Profile
const deleteProfile = async (req, res) => {
  try {
    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);
    if (!restaurant) {
      return res.status(404).json({ error: "Profile not found" });
    }
    res.json({ message: "Profile deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete profile" });
  }
};

// 👇 New controller: Get all restaurants for a specific partner
const getRestaurantsByPartner = async (req, res) => {
  try {
    const { partnerId } = req.params;
    const restaurants = await Restaurant.find({ partnerId }).populate("partnerId", "email");

    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch partner restaurants" });
  }
};

module.exports = {
  createProfile,
  getProfiles,
  getProfileById,
  updateProfile,
  deleteProfile,
  getRestaurantsByPartner,
};
