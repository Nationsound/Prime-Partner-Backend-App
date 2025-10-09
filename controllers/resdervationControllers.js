const mongoose = require("mongoose");
const Reservation = require("../models/reservationSchema");

// ✅ GET reservations for a specific partner
const getReservations = async (req, res) => {
  try {
    const { partnerId } = req.params; // assuming your route is /reservations/:partnerId

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    // ✅ Safely cast to ObjectId
    const validPartnerId = new mongoose.Types.ObjectId(partnerId.trim());

    const reservations = await Reservation.find({ partnerId: validPartnerId });
    res.status(200).json(reservations);
  } catch (error) {
    console.error("Error fetching reservations:", error);
    res.status(500).json({ message: "Error fetching reservations", error });
  }
};

// ✅ CREATE a new reservation
const createReservation = async (req, res) => {
  try {
    let { partnerId, date, time, size, name, table, status } = req.body;

    if (!partnerId) {
      return res.status(400).json({ message: "partnerId is required" });
    }

    // ✅ Convert partnerId to ObjectId before saving
    partnerId = new mongoose.Types.ObjectId(partnerId.trim());

    const newReservation = new Reservation({
      partnerId,
      date,
      time,
      size,
      name,
      table,
      status,
    });

    await newReservation.save();

    res.status(201).json({
      message: "Booking created successfully",
      booking: newReservation,
    });
  } catch (error) {
    console.error("Error creating reservation:", error);
    res.status(500).json({ message: "Error creating reservation", error });
  }
};

// ✅ UPDATE reservation
const updateReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Reservation.findByIdAndUpdate(id, req.body, { new: true });

    if (!updated) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    res.json(updated);
  } catch (error) {
    console.error("Error updating reservation:", error);
    res.status(500).json({ message: "Error updating reservation", error });
  }
};

// ✅ DELETE reservation
const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reservation.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    res.json({ message: "Reservation deleted successfully" });
  } catch (error) {
    console.error("Error deleting reservation:", error);
    res.status(500).json({ message: "Error deleting reservation", error });
  }
};

module.exports = {
  getReservations,
  createReservation,
  updateReservation,
  deleteReservation,
};
