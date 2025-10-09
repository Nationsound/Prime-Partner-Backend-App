const Analytics = require("../models/analyticsSchema");
const Reservation = require("../models/reservationSchema");

// ✅ Automatically updates chart data per partner
const createOrUpdateAnalytics = async (req, res) => {
  try {
    const { partnerId } = req.body;
    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const now = new Date();
    const dateLabel = now.toLocaleString("default", { month: "short", year: "numeric" }); // e.g. "Oct 2025"

    // Fetch reservations for this partner
    const allReservations = await Reservation.find({ partnerId });

    // Count total and current month bookings
    const totalBookings = allReservations.length;
    const monthBookings = allReservations.filter(r => {
      const d = new Date(r.createdAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    }).length;

    // Find the most active booking time slot
    const timeSlots = {};
    allReservations.forEach(r => {
      if (r.time) {
        timeSlots[r.time] = (timeSlots[r.time] || 0) + 1;
      }
    });
    const mostBookedTime =
      Object.keys(timeSlots).length > 0
        ? Object.entries(timeSlots).sort((a, b) => b[1] - a[1])[0][0]
        : "N/A";

    // Upsert for chart tracking
    const analytics = await Analytics.findOneAndUpdate(
      { partnerId, date: dateLabel },
      { bookings: monthBookings, totalBookings, timeSlot: mostBookedTime },
      { new: true, upsert: true }
    );

    res.status(200).json({ success: true, message: "Analytics updated", data: analytics });
  } catch (error) {
    console.error("Error updating analytics:", error);
    res.status(500).json({ message: "Server error updating analytics", error });
  }
};

// ✅ Get analytics data for chart
const getAnalytics = async (req, res) => {
  try {
    const { partnerId } = req.query;
    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const analytics = await Analytics.find({ partnerId }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: analytics });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Error fetching analytics", error });
  }
};

module.exports = { createOrUpdateAnalytics, getAnalytics };
