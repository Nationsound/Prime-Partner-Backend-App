const AnalyticsSummary = require("../models/analyticsSummarySchema");
const Reservation = require("../models/reservationSchema");

// Create or update summary for a specific partner
const createOrUpdateAnalyticsSummary = async (req, res) => {
  try {
    const { partnerId } = req.body;

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    // 1️⃣ Fetch all bookings for this partner
    const bookings = await Reservation.find({ partnerId });
    const totalBookings = bookings.length;

    // 2️⃣ Determine top time slot (hour with most bookings)
    const timeCounts = {};
    bookings.forEach((b) => {
      const hour = new Date(b.createdAt).getHours();
      const timeSlot = `${hour}:00`;
      timeCounts[timeSlot] = (timeCounts[timeSlot] || 0) + 1;
    });

    const topTimeSlot =
      Object.keys(timeCounts).length > 0
        ? Object.keys(timeCounts).reduce((a, b) =>
            timeCounts[a] > timeCounts[b] ? a : b
          )
        : "N/A";

    // 3️⃣ Simulate total views (for now)
    const totalViews = totalBookings * 250;

    // 4️⃣ Fetch conversion rate in EUR
    const conversionRes = await fetch(
      "https://api.exchangerate.host/latest?base=USD&symbols=EUR"
    );
    const conversionJson = await conversionRes.json();
    const conversionRate = conversionJson?.rates?.EUR || 0.92;

    // 5️⃣ Create or update summary
    const summary = await AnalyticsSummary.findOneAndUpdate(
      { partnerId },
      {
        totalBookings,
        topTimeSlot,
        totalViews,
        conversionRate,
      },
      { new: true, upsert: true }
    );

    res.status(201).json(summary);
  } catch (err) {
    console.error("Error creating/updating analytics summary:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Get latest summary for a specific partner
const getLatestSummary = async (req, res) => {
  try {
    const { partnerId } = req.query;

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    // ✅ Recalculate fresh data whenever this route is hit
    const bookings = await Reservation.find({ partnerId });
    const totalBookings = bookings.length;

    const timeCounts = {};
    bookings.forEach((b) => {
      const hour = new Date(b.createdAt).getHours();
      const timeSlot = `${hour}:00`;
      timeCounts[timeSlot] = (timeCounts[timeSlot] || 0) + 1;
    });

    const topTimeSlot =
      Object.keys(timeCounts).length > 0
        ? Object.keys(timeCounts).reduce((a, b) =>
            timeCounts[a] > timeCounts[b] ? a : b
          )
        : "N/A";

    const totalViews = totalBookings * 5;

    const conversionRes = await fetch(
      "https://api.exchangerate.host/latest?base=USD&symbols=EUR"
    );
    const conversionJson = await conversionRes.json();
    const conversionRate = conversionJson?.rates?.EUR || 0.92;

    // Update summary record automatically
    const latest = await AnalyticsSummary.findOneAndUpdate(
      { partnerId },
      { totalBookings, topTimeSlot, totalViews, conversionRate },
      { new: true, upsert: true }
    );

    res.json(latest);
  } catch (err) {
    console.error("Error fetching analytics summary:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

module.exports = {
  createOrUpdateAnalyticsSummary,
  getLatestSummary,
};
