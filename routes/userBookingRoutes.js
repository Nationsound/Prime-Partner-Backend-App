const express = require("express");
const userBookingControllers = require("../controllers/userBookingControllers");

const router = express.Router();

// POST - create booking
router.post("/create", userBookingControllers.createBooking);

// GET - all bookings
router.get("/", userBookingControllers.getAllBookings);

// GET - bookings by partnerId
router.get("/:partnerId", userBookingControllers.getBookingsByPartner);

module.exports = router;
