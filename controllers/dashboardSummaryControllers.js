const DashboardSummary = require("../models/dashboardSummarySchema");
const Reservation = require("../models/reservationSchema");

// @desc Get dashboard summary for a partner
const getDashboardSummary = async (req, res) => {
  try {
    const { partnerId } = req.query;
    if (!partnerId)
      return res.status(400).json({ message: "Partner ID is required" });

    // Find summary record (if exists)
    let summary = await DashboardSummary.findOne({ partnerId });

    // Count all pending reservations for this partner
    const pendingReservationsCount = await Reservation.countDocuments({
      partnerId,
      status: "pending",
    });

    // If summary doesn’t exist, create a default response
    if (!summary) {
      summary = {
        totalBookings: 0,
        incomingReservations: pendingReservationsCount,
        payoutAmount: 0,
        payoutStatus: "pending",
        viewsThisWeek: 0,
      };
    } else {
      // Merge real-time pending count into summary
      summary = {
        ...summary.toObject(),
        incomingReservations: pendingReservationsCount,
      };
    }

    res.status(200).json(summary);
  } catch (err) {
    console.error("Error fetching dashboard summary:", err);
    res.status(500).json({ message: "Server error fetching dashboard summary" });
  }
};

// @desc Update or create dashboard summary (e.g. payout update)
const updateDashboardSummary = async (req, res) => {
  try {
    const {
      partnerId,
      totalBookings,
      incomingReservations,
      payoutAmount,
      payoutStatus,
      viewsThisWeek,
    } = req.body;

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    // 🔹 Auto-calculate approved bookings for that partner
    const approvedCount = await Reservation.countDocuments({
      partnerId,
      status: "approved",
    });

    // 🔹 Auto-calculate pending bookings (incoming)
    const pendingCount = await Reservation.countDocuments({
      partnerId,
      status: "pending",
    });

    // 🔹 Determine payout dynamically (example: ₦10,000 per booking)
    const calculatedPayout = approvedCount * 10000;
    const calculatedPayoutStatus =
      approvedCount > 0 ? `${approvedCount} paid` : "pending";

    // 🔹 Update the dashboard summary
    const summary = await DashboardSummary.findOneAndUpdate(
      { partnerId },
      {
        totalBookings: totalBookings ?? approvedCount,
        incomingReservations: incomingReservations ?? pendingCount,
        payoutAmount: payoutAmount ?? calculatedPayout,
        payoutStatus: payoutStatus ?? calculatedPayoutStatus,
        viewsThisWeek: viewsThisWeek ?? 0,
      },
      { new: true, upsert: true }
    );

    res.status(200).json(summary);
  } catch (err) {
    console.error("Error updating dashboard summary:", err);
    res.status(500).json({
      message: "Server error updating dashboard summary",
      error: err.message,
    });
  }
};

module.exports = {
  getDashboardSummary,
  updateDashboardSummary,
};
