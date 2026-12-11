import { useState } from 'react';
import { ChevronDown, LayoutDashboard, LogOut, MapPin, Menu, User, Wrench, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useLocationSelection } from '../../hooks/useLocationSelection';
import { getDashboardPathByRole } from '../../utils/roleRedirect';

function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const { location, setLocation, citiesForState } = useLocationSelection();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const dashboardPath = getDashboardPathByRole(role);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-brand-600 font-semibold' : 'text-slate-600 hover:text-navy-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-white shadow-xs">
              <Wrench className="h-4.5 w-4.5 text-accent-500" />
            </span>
            <div className="leading-tight">
              <span className="font-display text-lg font-extrabold tracking-tight text-navy-900">
                Fix<span className="text-brand-600">Mate</span>
              </span>
              <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
                Tamil Nadu &amp; India Home Services
              </span>
            </div>
          </Link>

          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 lg:flex">
            <MapPin className="h-3.5 w-3.5 text-accent-500" />
            <select
              aria-label="Select city"
              value={location.city || ''}
              onChange={(e) => setLocation({ city: e.target.value, area: '' })}
              className="cursor-pointer bg-transparent pr-1 font-semibold text-navy-900 focus:outline-none"
            >
              <option value="">All Tamil Nadu</option>
              {citiesForState.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none h-3 w-3 text-slate-400" />
          </div>
        </div>

        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/services" className={navLinkClass}>
            Services
          </NavLink>
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={navLinkClass}>
            Contact
          </NavLink>
          {!isAuthenticated && (
            <NavLink to="/become-provider" className={navLinkClass}>
              Become a Provider
            </NavLink>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {isAuthenticated ? (
            <>
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-200/80"
              >
                <LayoutDashboard className="h-4 w-4 text-brand-600" />
                <span>Dashboard</span>
                <span className="rounded-md bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                  {role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-100"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-navy-900 transition hover:bg-slate-50"
              >
                Customer Sign Up
              </Link>
              <Link
                to="/services"
                className="rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-700"
              >
                Book a Service
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
            <MapPin className="h-4 w-4 text-accent-500" />
            <select
              aria-label="Select city mobile"
              value={location.city || ''}
              onChange={(e) => setLocation({ city: e.target.value, area: '' })}
              className="w-full bg-transparent font-semibold text-navy-900 focus:outline-none"
            >
              <option value="">All Tamil Nadu Cities</option>
              {citiesForState.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Home
            </Link>
            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Services
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              About
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900 hover:bg-slate-50"
            >
              Contact
            </Link>
            {!isAuthenticated && (
              <Link
                to="/become-provider"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-accent-600 hover:bg-accent-50"
              >
                Become a Service Provider
              </Link>
            )}
          </div>

          <div className="mt-3 border-t border-slate-100 pt-3">
            {isAuthenticated ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm">
                  <span className="flex items-center gap-2 font-semibold text-navy-900">
                    <User className="h-4 w-4 text-brand-600" />
                    {user?.name}
                  </span>
                  <span className="rounded bg-navy-900 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    {role}
                  </span>
                </div>
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-rose-600"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200 px-3 py-2.5 text-center text-sm font-semibold text-navy-900"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Customer Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
