import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [myBookingId, setMyBookingId] = useState(null);

  const fetchEvent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.data);
    } catch (err) {
      setError('Event not found.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const checkIfBooked = useCallback(async () => {
    if (!user) return;
    try {
      const res = await api.get('/bookings/my');
      const existing = res.data.data.find(
        (b) => b.event?._id === id && b.status === 'confirmed'
      );
      setMyBookingId(existing ? existing._id : null);
    } catch (err) {
      // silently ignore — not critical
    }
  }, [id, user]);

  useEffect(() => {
    fetchEvent();
    checkIfBooked();
  }, [fetchEvent, checkIfBooked]);

  const handleRegister = async () => {
    setActionLoading(true);
    try {
      await api.post(`/bookings/${id}`);
      toast.success('Successfully registered!');
      fetchEvent();
      checkIfBooked();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = async () => {
    if (!myBookingId) return;
    setActionLoading(true);
    try {
      await api.delete(`/bookings/${myBookingId}`);
      toast.success('Booking cancelled.');
      setMyBookingId(null);
      fetchEvent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await api.delete(`/events/${id}`);
      toast.success('Event deleted.');
      navigate('/my-events');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed.');
    }
  };

  if (loading) return <p className="text-center py-12 text-gray-500">Loading...</p>;
  if (error) return <p className="text-center py-12 text-red-600">{error}</p>;
  if (!event) return null;

  const availableSeats = event.capacity - (event.attendees?.length || 0);
  const isOwner = user && event.organizer?._id === user.id;
  const isAdmin = user?.role === 'admin';
  const canManage = isOwner || isAdmin;
  const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="h-64 bg-gray-200 rounded-lg mb-6 flex items-center justify-center overflow-hidden">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <span className="text-gray-400">No image</span>
        )}
      </div>

      <span className="inline-block bg-blue-100 text-blue-700 text-xs font-medium px-2 py-1 rounded mb-3">
        {event.category}
      </span>

      <h1 className="text-3xl font-bold text-gray-800 mb-2">{event.title}</h1>
      <p className="text-gray-500 mb-1">{formattedDate}</p>
      <p className="text-gray-500 mb-1">{event.venue}</p>
      <p className="text-gray-500 mb-4">Organized by {event.organizer?.name}</p>

      <p className="text-gray-700 mb-6 whitespace-pre-line">{event.description}</p>

      <p className={`font-medium mb-4 ${availableSeats > 0 ? 'text-green-600' : 'text-red-600'}`}>
        {availableSeats > 0 ? `${availableSeats} of ${event.capacity} seats available` : 'This event is full'}
      </p>

      {!user && (
        <p className="text-sm text-gray-500 mb-4">
          Please log in to register for this event.
        </p>
      )}

      {user && !canManage && !myBookingId && (
        <button
          onClick={handleRegister}
          disabled={availableSeats <= 0 || actionLoading}
          className="bg-blue-600 text-white px-5 py-2 rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
        >
          {actionLoading ? 'Processing...' : availableSeats <= 0 ? 'Event Full' : 'Register'}
        </button>
      )}

      {user && myBookingId && (
        <button
          onClick={handleCancelBooking}
          disabled={actionLoading}
          className="bg-red-600 text-white px-5 py-2 rounded-md font-medium hover:bg-red-700 disabled:opacity-50 transition"
        >
          {actionLoading ? 'Processing...' : 'Cancel Registration'}
        </button>
      )}

      {canManage && (
        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={() => navigate(`/edit-event/${id}`)}
            className="bg-gray-700 text-white px-4 py-2 rounded-md hover:bg-gray-800 transition"
          >
            Edit Event
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition"
          >
            Delete Event
          </button>
        </div>
      )}
    </div>
  );
};

export default EventDetails;

