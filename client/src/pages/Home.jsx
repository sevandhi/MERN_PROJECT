import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import EventCard from '../components/EventCard';

const CATEGORIES = ['All', 'Technology', 'Music', 'Business', 'Sports', 'Arts', 'Other'];

const Home = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;

      const res = await api.get('/events', { params });
      setEvents(res.data.data);
      setTotalPages(res.data.totalPages);
    } catch (err) {
      setError('Failed to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 400);
    return () => clearTimeout(timer);
  }, [fetchEvents]);

  useEffect(() => {
    setPage(1);
  }, [search, category]);

  return (
    <div>
      {/* Hero */}
      <div className="bg-ink text-paper">
        <div className="max-w-6xl mx-auto px-4 pt-14 pb-10">
          <span className="tag bg-signal/20 text-signal font-mono" style={{ color: '#8CA0FF' }}>
            {events.length > 0 ? `${events.length}+ EVENTS LIVE` : 'BOOKING OPEN'}
          </span>
          <h1 className="font-display font-semibold text-4xl sm:text-5xl mt-4 mb-3 max-w-xl leading-[1.05]">
            Find your next event.
            <br />
            <span className="text-paper/50">Reserve your seat.</span>
          </h1>
          <p className="text-paper/60 max-w-md mb-8">
            Browse conferences, meetups, and shows near you, then book in one tap.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 max-w-2xl">
            <input
              type="text"
              placeholder="Search by event name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 px-4 py-3 rounded-md bg-white/10 border border-white/15 text-paper placeholder:text-paper/40
                         focus:outline-none focus:ring-2 focus:ring-signal focus:bg-white/15 transition"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-3 rounded-md bg-white/10 border border-white/15 text-paper
                         focus:outline-none focus:ring-2 focus:ring-signal transition"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="text-ink">{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-10">
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-72 rounded-xl bg-paper-dim animate-pulse" />
            ))}
          </div>
        )}

        {!loading && error && (
          <p className="text-coral text-center py-12">{error}</p>
        )}

        {!loading && !error && events.length === 0 && (
          <div className="text-center py-16">
            <p className="font-display text-xl text-ink/40 mb-1">No events match that search.</p>
            <p className="text-sm text-ink/40">Try a different keyword or category.</p>
          </div>
        )}

        {!loading && !error && events.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed font-mono text-xs uppercase tracking-wide"
                >
                  &larr; Prev
                </button>
                <span className="ticket-meta text-ink/40">
                  {String(page).padStart(2, '0')} / {String(totalPages).padStart(2, '0')}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-ghost disabled:opacity-30 disabled:cursor-not-allowed font-mono text-xs uppercase tracking-wide"
                >
                  Next &rarr;
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Home;

