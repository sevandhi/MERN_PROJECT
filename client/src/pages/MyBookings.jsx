import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/bookings/my');
      setBookings(res.data.data);
    } catch (err) {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Cancel this booking?')) return;

    setCancellingId(bookingId);
    try {
      await api.delete(`/bookings/${bookingId}`);
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Bookings</h1>

      {loading && <p className="text-gray-500 text-center py-12">Loading...</p>}
      {error && <p className="text-red-600 text-center py-12">{error}</p>}

      {!loading && !error && confirmedBookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 mb-4">You haven't registered for any events yet.</p>
          <Link to="/" className="text-blue-600 hover:underline">
            Browse events
          </Link>
        </div>
      )}

      {!loading && !error && confirmedBookings.length > 0 && (
        <div className="space-y-4">
          {confirmedBookings.map((booking) => {
            const event = booking.event;
            if (!event) return null; // event may have been deleted

            const formattedDate = new Date(event.date).toLocaleDateString('en-US', {
              year: 'numeric', month: 'short', day: 'numeric',
            });

            return (
              <div
                key={booking._id}
                className="bg-white rounded-lg shadow-md p-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="w-16 h-16 bg-gray-200 rounded-md flex-shrink-0 flex items-center justify-center overflow-hidden">
                    {event.imageUrl ? (
                      <img src={event.imageUrl} alt={event.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-gray-400 text-xs">No image</span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <Link
                      to={`/events/${event._id}`}
                      className="font-semibold text-gray-800 hover:text-blue-600 truncate block"
                    >
                      {event.title}
                    </Link>
                    <p className="text-sm text-gray-500">{formattedDate} · {event.venue}</p>
                    <span className="inline-block mt-1 bg-blue-100 text-blue-700 text-xs font-medium px-2 py-0.5 rounded">
                      {event.category}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleCancel(booking._id)}
                  disabled={cancellingId === booking._id}
                  className="text-sm bg-red-50 text-red-600 px-3 py-1.5 rounded hover:bg-red-100 disabled:opacity-50 transition flex-shrink-0"
                >
                  {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyBookings;