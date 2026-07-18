const express = require('express');
const router = express.Router();
const {
  createBooking,
  cancelBooking,
  getMyBookings,
  getEventAttendees,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// IMPORTANT: /my must come before other routes with params to avoid conflicts
router.get('/my', protect, getMyBookings);
router.get('/event/:eventId', protect, authorize('organizer', 'admin'), getEventAttendees);
router.post('/:eventId', protect, createBooking);
router.delete('/:id', protect, cancelBooking);

module.exports = router;