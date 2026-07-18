import { Link } from 'react-router-dom';

const EventCard = ({ event }) => {
  const dateObj = new Date(event.date);
  const day = dateObj.toLocaleDateString('en-US', { day: '2-digit' });
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();

  const availableSeats = event.capacity - (event.attendees?.length || 0);
  const isFull = availableSeats <= 0;
  const isLow = !isFull && availableSeats <= event.capacity * 0.2;

  return (
    <Link to={`/events/${event._id}`} className="block group">
      <div className="ticket-stub">
        {/* Image + date badge */}
        <div className="h-36 bg-paper-dim relative overflow-hidden">
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-display text-3xl text-ink/10">{event.category?.charAt(0)}</span>
            </div>
          )}

          <div className="absolute top-3 left-3 bg-white rounded-md px-2 py-1 shadow-sm text-center leading-none">
            <div className="font-mono font-semibold text-sm text-ink">{day}</div>
            <div className="font-mono text-[10px] text-ink/50 tracking-wide">{month}</div>
          </div>
        </div>

        {/* Info section */}
        <div className="px-4 pt-4 pb-3">
          <span className="tag-category">{event.category}</span>
          <h3 className="font-display font-semibold text-base text-ink mt-2 mb-1 truncate">
            {event.title}
          </h3>
          <p className="text-sm text-ink/50 truncate">{event.venue}</p>
        </div>

        {/* Perforated tear line -- the signature detail */}
        <div className="ticket-perforation mx-4" />

        {/* Stub footer, like the tear-off portion of a real ticket */}
        <div className="px-4 py-3 flex items-center justify-between">
          <span className="ticket-meta text-ink/50">{weekday}</span>
          <span
            className={`ticket-meta font-semibold ${
              isFull ? 'text-coral' : isLow ? 'text-amber' : 'text-mint'
            }`}
          >
            {isFull ? 'SOLD OUT' : `${availableSeats} LEFT`}
          </span>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;

