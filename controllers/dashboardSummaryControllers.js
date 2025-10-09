const DashboardSummary = require("../models/dashboardSummarySchema");
const Reservation = require("../models/reservationSchema");

// 🗓 Helper: Get start of current week (Monday)
const getStartOfWeek = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const start = new Date(now);
  start.setDate(diff);
  start.setHours(0, 0, 0, 0);
  return start;
};

// 🧩 Normalize date string (handles "YYYY-MM-DD")
const normalizeDate = (d) => {
  try {
    return new Date(d);
  } catch {
    return null;
  }
};

// 💼 Get dashboard summary
const getDashboardSummary = async (req, res) => {
  try {
    const { partnerId } = req.query;
    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfWeek = getStartOfWeek();

    // 🧠 Fetch all partner reservations to compute safely
    const allReservations = await Reservation.find({ partnerId });

    if (!allReservations.length) {
      return res.status(200).json({
        partnerId,
        totalBookings: 0,
        incomingReservations: 0,
        payoutAmount: 0,
        payoutStatus: "pending",
        viewsThisWeek: 0,
        approvedReservations: 0,
      });
    }

    // ✅ Handle string or Date comparison robustly
    const isToday = (rDate) => {
      const rd = normalizeDate(rDate);
      return rd && rd >= today;
    };

    const isThisWeek = (rDate) => {
      const rd = normalizeDate(rDate);
      return rd && rd >= startOfWeek;
    };

    const totalBookings = allReservations.length;
    const approvedReservations = allReservations.filter(
      (r) => r.status?.toLowerCase() === "approved"
    ).length;
    const incomingReservations = allReservations.filter(
      (r) => r.status?.toLowerCase() === "pending" && isToday(r.date)
    ).length;
    const thisWeekViews = allReservations.filter((r) => isThisWeek(r.date)).length;

    const euroPerBooking = 10;
    const payoutAmount = approvedReservations * euroPerBooking;
    const payoutStatus =
      approvedReservations > 0 ? `${approvedReservations} paid` : "pending";

    // 💾 Save or update summary
    const summary = await DashboardSummary.findOneAndUpdate(
      { partnerId },
      {
        partnerId,
        totalBookings,
        incomingReservations,
        payoutAmount,
        payoutStatus,
        viewsThisWeek: thisWeekViews,
        approvedReservations,
      },
      { new: true, upsert: true }
    );

    console.log({
      totalBookings,
      incomingReservations,
      approvedReservations,
      payoutAmount,
      payoutStatus,
    });

    return res.status(200).json(summary);
  } catch (err) {
    console.error("Error fetching dashboard summary:", err);
    res.status(500).json({ message: "Server error fetching dashboard summary", error: err.message });
  }
};


// 💶 Update dashboard summary (after reservation actions)
const updateDashboardSummary = async (req, res) => {
  try {
    const { partnerId } = req.body;
    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfWeek = getStartOfWeek();

    // Detect correct date field in Reservation model
    const sampleReservation = await Reservation.findOne({ partnerId });
    const dateField = sampleReservation?.date ? "date" : "createdAt";

    // 🧮 Counts
    const [pendingToday, approvedCount, totalBookingsCount, viewsThisWeekCount] = await Promise.all([
      // ✅ Incoming = pending today
      Reservation.countDocuments({
        partnerId,
        status: { $regex: /^pending$/i },
        [dateField]: { $gte: today },
      }),

      // ✅ Approved reservations for payout
      Reservation.countDocuments({
        partnerId,
        status: { $regex: /^approved$/i }, // case-insensitive
      }),

      // ✅ Total bookings
      Reservation.countDocuments({ partnerId }),

      // ✅ Weekly views = count of all bookings made this week
      Reservation.countDocuments({
        partnerId,
        [dateField]: { $gte: startOfWeek },
      }),
    ]);

    // 💰 Payout logic
    const euroPerBooking = 10;
    const payoutAmount = approvedCount * euroPerBooking;
    const payoutStatus =
      approvedCount > 0
        ? `${approvedCount} approved (€${payoutAmount})`
        : "pending";

    // 🧾 Update or create summary
    const summary = await DashboardSummary.findOneAndUpdate(
      { partnerId },
      {
        partnerId,
        totalBookings: totalBookingsCount,
        incomingReservations: pendingToday,
        payoutAmount,
        payoutStatus,
        viewsThisWeek: viewsThisWeekCount,
        approvedReservations: approvedCount,
        updatedAt: new Date(),
      },
      { new: true, upsert: true }
    );

    return res.status(200).json(summary);
  } catch (err) {
    console.error("Error updating dashboard summary:", err);
    return res.status(500).json({
      message: "Server error updating dashboard summary",
      error: err.message,
    });
  }
};

module.exports = {
  getDashboardSummary,
  updateDashboardSummary,
};
