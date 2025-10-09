const Reservation = require("../models/reservationSchema");

// @desc Get all reservations (optionally filtered by partner)
const getReservations = async (req, res) => {
  try {
    const { partnerId } = req.query;

    if (!partnerId) {
      return res.status(400).json({ message: "Partner ID is required" });
    }

    const reservations = await Reservation.find({ partnerId });
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: "Error fetching reservations", error });
  }
};

// @desc Create a new reservation
const createReservation = async (req, res) => {
  try {
    const { partnerId, date, time, size, name, table, status } = req.body;

    if (!partnerId) {
      return res.status(400).json({ message: "partnerId is required" });
    }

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
    res.status(201).json(newReservation);
  } catch (error) {
    res.status(500).json({ message: "Error creating reservation", error });
  }
};

// @desc Update reservation
const updateReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Reservation.findByIdAndUpdate(id, req.body, {
      new: true,
    });

    if (!updated) return res.status(404).json({ message: "Reservation not found" });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error updating reservation", error });
  }
};

// @desc Delete reservation
const deleteReservation = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Reservation.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ message: "Reservation not found" });

    res.json({ message: "Reservation deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting reservation", error });
  }
};

module.exports = {
  getReservations,
  createReservation,
  updateReservation,
  deleteReservation,
};
