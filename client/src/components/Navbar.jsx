import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-ink text-paper">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="w-7 h-7 rounded-md bg-signal flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform duration-200">
            <span className="w-2 h-2 rounded-full bg-white" />
          </span>
          <span className="font-display font-semibold text-lg tracking-tight">
            EventHub
          </span>
        </Link>

        <div className="flex items-center gap-6 text-sm">
          <Link to="/" className="text-paper/70 hover:text-paper transition-colors">
            Events
          </Link>

          {!user && (
            <>
              <Link to="/login" className="text-paper/70 hover:text-paper transition-colors">
                Login
              </Link>
              <Link
                to="/register"
                className="bg-signal text-white px-3.5 py-1.5 rounded-md font-medium hover:bg-signal-dark transition-colors"
              >
                Register
              </Link>
            </>
          )}

          {user && (
            <>
              {(user.role === 'organizer' || user.role === 'admin') && (
                <Link to="/my-events" className="text-paper/70 hover:text-paper transition-colors">
                  My Events
                </Link>
              )}
              <Link to="/my-bookings" className="text-paper/70 hover:text-paper transition-colors">
                My Bookings
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" className="text-paper/70 hover:text-paper transition-colors">
                  Admin
                </Link>
              )}

              <div className="h-5 w-px bg-paper/15" />

              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-signal/20 text-signal-dark flex items-center justify-center text-xs font-semibold font-mono uppercase" style={{ color: '#8CA0FF' }}>
                  {user.name.charAt(0)}
                </span>
                <span className="text-paper/60 font-mono text-xs uppercase tracking-wide hidden sm:inline">
                  {user.role}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-paper/70 hover:text-coral transition-colors"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

