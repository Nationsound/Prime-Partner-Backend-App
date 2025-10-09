const UserBooking = require("../models/reservationSchema");

// ✅ Create new booking
const createBooking = async (req, res) => {
  try {
    const { partnerId, date, time, size, name, table } = req.body;

    if (!partnerId || !date || !time || !size || !name) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const newBooking = new UserBooking({
      partnerId,
      date,
      time,
      size,
      name,
      table,
      status: "Pending",
    });

    const savedBooking = await newBooking.save();
    res.status(201).json({
      message: "Booking created successfully",
      booking: savedBooking,
    });
  } catch (error) {
    console.error("Error creating booking:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all bookings (for admin/testing)
const getAllBookings = async (req, res) => {
  try {
    const bookings = await UserBooking.find().populate("partnerId", "name");
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

// ✅ Get bookings by partnerId
const getBookingsByPartner = async (req, res) => {
  try {
    const { partnerId } = req.params;
    const bookings = await UserBooking.find({ partnerId });
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching partner bookings" });
  }
};

module.exports = {
  createBooking,
  getAllBookings,
  getBookingsByPartner,
};
