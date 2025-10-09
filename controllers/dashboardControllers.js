const Booking = require("../models/bookingSchema");
const Card = require("../models/cardSchema");

// Get Dashboard Data (can filter by partnerId)
const getDashboardData = async (req, res) => {
  try {
    const { partnerId } = req.query;
    const query = partnerId ? { partnerId } : {};

    const bookings = await Booking.find(query);
    const cards = await Card.find(query);

    res.json({ bookings, cards });
  } catch (err) {
    console.error("Dashboard fetch error:", err.message);
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
};

// Create a new booking
const createBooking = async (req, res) => {
  try {
    const { booking_id, date, amount, status, withdrawal_earnings } = req.body;

    const partnerId = req.partner?._id || req.body.partnerId;

    if (!partnerId) {
      return res.status(400).json({ error: "Partner ID is required" });
    }

    const newBooking = new Booking({
      booking_id,
      date,
      amount,
      status,
      withdrawal_earnings,
      partnerId,
    });

    const savedBooking = await newBooking.save();
    res.status(201).json(savedBooking);
  } catch (err) {
    console.error("Create booking error:", err.message);
    res.status(400).json({ error: err.message });
  }
};

// Get all bookings (optionally by partner)
const getBookings = async (req, res) => {
  try {
    const { partnerId } = req.query;
    const query = partnerId ? { partnerId } : {};

    const bookings = await Booking.find(query).populate("partnerId", "email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Create a new card
const createCard = async (req, res) => {
  try {
    const partnerId = req.partner?._id || req.body.partnerId;

    if (!partnerId) {
      return res.status(400).json({ error: "Partner ID is required" });
    }

    const newCard = new Card({ ...req.body, partnerId });
    const savedCard = await newCard.save();

    res.status(201).json(savedCard);
  } catch (err) {
    console.error("Create card error:", err.message);
    res.status(400).json({ error: err.message });
  }
};

// Get cards (optionally by partner)
const getCards = async (req, res) => {
  try {
    const { partnerId } = req.query;
    const query = partnerId ? { partnerId } : {};

    const cards = await Card.find(query).populate("partnerId", "email");
    res.json(cards);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// New: Get bookings by partnerId via param
const getBookingsByPartner = async (req, res) => {
  try {
    const { partnerId } = req.params;
    const bookings = await Booking.find({ partnerId }).populate("partnerId", "email");
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch partner bookings" });
  }
};

module.exports = {
  getDashboardData,
  createBooking,
  createCard,
  getBookings,
  getCards,
  getBookingsByPartner,
};
