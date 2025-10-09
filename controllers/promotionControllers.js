const Promotion = require("../models/promotionSchema");

const createPromotion = async (req, res) => {
  try {
    const { partnerId, title, description, startDate, endDate } = req.body;

    if (!partnerId || !title || !description || !startDate || !endDate) {
      return res.status(400).json({ message: "All fields are required, including partnerId." });
    }

    const promotion = new Promotion({
      partnerId,
      title,
      description,
      startDate,
      endDate,
    });

    await promotion.save();
    res.status(201).json({ message: "Promotion created successfully", promotion });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error creating promotion", error: err.message });
  }
};

// Fetch promotions for a specific partner
const getPromotionsByPartner = async (req, res) => {
  try {
    const { partnerId } = req.query;

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const promotions = await Promotion.find({ partnerId }).sort({ createdAt: -1 });
    res.status(200).json(promotions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error fetching promotions", error: err.message });
  }
};

module.exports = {
  createPromotion,
  getPromotionsByPartner,
};
