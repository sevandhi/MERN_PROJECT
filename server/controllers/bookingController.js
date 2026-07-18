const Booking = require('../models/Booking');
const Event = require('../models/Event');

// @route  POST /api/bookings/:eventId
// @access Protected
const createBooking = async (req, res) => {
  try {
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }

    if (event.attendees.length >= event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }

    const alreadyBooked = await Booking.findOne({
      event: eventId,
      user: req.user.id,
      status: 'confirmed',
    });

    if (alreadyBooked) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }

    const booking = await Booking.create({
      event: eventId,
      user: req.user.id,
    });

    event.attendees.push(req.user.id);
    await event.save();

    res.status(201).json({ success: true, data: booking });
  } catch (err) {
    // Handles the unique index (event+user) as a safety net too
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  DELETE /api/bookings/:id
// @access Protected (only the booking's own user)
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking' });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Event.findByIdAndUpdate(booking.event, {
      $pull: { attendees: req.user.id },
    });

    res.status(200).json({ success: true, message: 'Booking cancelled' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/bookings/my
// @access Protected
const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .populate('event', 'title date venue category imageUrl')
      .sort({ bookedAt: -1 });

    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @route  GET /api/bookings/event/:eventId
// @access Protected (organizer/admin)
const getEventAttendees = async (req, res) => {
  try {
    const bookings = await Booking.find({ event: req.params.eventId, status: 'confirmed' })
      .populate('user', 'name email');

    res.status(200).json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { createBooking, cancelBooking, getMyBookings, getEventAttendees };