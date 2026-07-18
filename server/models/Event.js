const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
  },
  capacity: {
    type: Number,
    required: [true, 'Capacity is required'],
    min: 1,
  },
  imageUrl: {
    type: String,
    default: '',
  },
  organizer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  attendees: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Virtual field: seats still available.
// Guarded because some queries populate only a subset of fields (e.g. bookings
// listing), which leaves capacity/attendees undefined on that populated doc --
// without the guard, Mongoose would throw when serializing to JSON.
eventSchema.virtual('availableSeats').get(function () {
  if (this.capacity === undefined || this.attendees === undefined) {
    return undefined;
  }
  return this.capacity - this.attendees.length;
});

module.exports = mongoose.model('Event', eventSchema);