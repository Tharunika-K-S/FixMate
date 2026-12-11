import { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, ShieldCheck, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { createBooking } from '../../api/bookingApi';
import { useAuth } from '../../hooks/useAuth';
import { useLocationSelection } from '../../hooks/useLocationSelection';
import { formatINR, formatIndianDate } from '../../utils/formatters';
import Alert from '../common/Alert';
import Button from '../common/Button';
import InputField from '../common/InputField';

const TIME_SLOTS = ['09:00 AM', '11:30 AM', '02:30 PM', '05:00 PM'];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

function BookingModal({ isOpen, onClose, service, onBookingCreated }) {
  const { isAuthenticated, role, user } = useAuth();
  const { location: selectedLocation } = useLocationSelection();
  const navigate = useNavigate();
  const routerLocation = useLocation();

  const [date, setDate] = useState(getTodayIso);
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setAddress(user?.address || '');
      setCity(user?.city || selectedLocation.city || service?.city || 'Coimbatore');
      setArea(user?.area || selectedLocation.area || '');
      setDate(getTodayIso());
      setSlot(TIME_SLOTS[0]);
      setNotes('');
      setError('');
      setCreatedBooking(null);
    }
  }, [isOpen, user, selectedLocation, service?._id, service?.city]);

  if (!isOpen || !service) return null;

  const isCustomer = isAuthenticated && role === 'customer';
  const providerName = service.provider?.name || 'Verified Pro';
  const providerLocation =
    [service.provider?.area, service.provider?.city || service.city].filter(Boolean).join(', ') ||
    service.providerProfile?.serviceAreas?.[0] ||
    'Tamil Nadu';

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');

    if (!isAuthenticated) {
      onClose();
      navigate('/login', { state: { from: routerLocation } });
      return;
    }

    if (role !== 'customer') {
      setError('Only logged-in customer accounts can submit service bookings.');
      return;
    }

    if (!date) {
      setError('Please select a preferred booking date.');
      return;
    }

    if (date < getTodayIso()) {
      setError('Booking date cannot be in the past.');
      return;
    }

    if (!address.trim() || address.trim().length < 5) {
      setError('Please enter your complete home address (at least 5 characters).');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await createBooking({
        serviceId: service._id,
        bookingDate: date,
        bookingTime: slot,
        address: address.trim(),
        city: city.trim(),
        area: area.trim(),
        description: notes.trim(),
      });
      const booking = response.data?.booking;
      setCreatedBooking(booking);
      onBookingCreated?.(booking);
    } catch (err) {
      setError(err.message || 'Failed to create booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setCreatedBooking(null);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-6 py-4 text-white">
          <div>
            <span className="text-xs font-semibold tracking-wide text-accent-400 uppercase">
              Confirm Service Booking
            </span>
            <h3 className="text-lg font-bold">{service.title}</h3>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close booking dialog"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {createdBooking ? (
          <div className="p-6 text-center sm:p-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h4 className="mt-4 text-xl font-bold text-navy-900">Booking Confirmed</h4>
            <p className="mt-2 text-sm text-slate-600">
              Your booking for{' '}
              <span className="font-semibold text-navy-900">{service.title}</span> with{' '}
              <span className="font-semibold text-navy-900">{providerName}</span> is now{' '}
              <span className="font-semibold uppercase text-accent-600">
                {createdBooking.status}
              </span>
              .
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
              <p>
                Scheduled:{' '}
                <strong className="text-navy-900">
                  {formatIndianDate(createdBooking.bookingDate)} at {createdBooking.bookingTime}
                </strong>
              </p>
              <p className="mt-1">
                Server-Verified Total:{' '}
                <strong className="text-navy-900">{formatINR(createdBooking.totalPrice)}</strong>
              </p>
            </div>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button onClick={handleClose}>Done</Button>
              <Button
                variant="outline"
                onClick={() => {
                  handleClose();
                  navigate('/customer/dashboard');
                }}
              >
                View My Bookings
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4 p-6">
            <Alert variant="error" message={error} />

            {isAuthenticated && !isCustomer && (
              <Alert
                variant="warning"
                message={`You are signed in as ${role}. Only customer accounts can book services.`}
              />
            )}

            {/* Booking Summary Banner */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-navy-900">{providerName}</p>
                  <p className="text-xs text-slate-500">{providerLocation}</p>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-slate-500">Starting Price</span>
                  <span className="text-lg font-extrabold text-navy-900">
                    {formatINR(service.price)}
                  </span>
                </div>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-3 border-t border-slate-200 pt-2.5 text-xs text-slate-600">
                <span>Est. Duration: {service.duration || '60 mins'}</span>
                <span>&bull;</span>
                <span>Selected Slot: {formatIndianDate(date)} at {slot}</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <InputField
                id="booking-date"
                name="date"
                type="date"
                label="Preferred Date"
                icon={Calendar}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Arrival Window
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {TIME_SLOTS.map((time) => (
                    <button
                      key={time}
                      type="button"
                      onClick={() => setSlot(time)}
                      className={`flex cursor-pointer items-center justify-center gap-1 rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                        slot === time
                          ? 'border-accent-500 bg-accent-50 text-accent-600'
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <Clock className="h-3 w-3" />
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <InputField
                id="booking-city"
                name="city"
                label="City / Town"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Coimbatore"
              />
              <InputField
                id="booking-area"
                name="area"
                label="Area / Locality"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="RS Puram"
              />
            </div>

            <InputField
              id="booking-address"
              name="address"
              label="Door No., Street & Landmark"
              icon={MapPin}
              placeholder="e.g., 42 DB Road, Near Brookefields"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              required
            />

            <div>
              <label
                htmlFor="booking-notes"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Describe Your Problem (Optional)
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Kitchen tap dripping continuously..."
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-700">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              Final booking price in ₹ is verified securely on the server.
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={isSubmitting}
                disabled={isAuthenticated && !isCustomer}
              >
                {isAuthenticated ? 'Confirm Booking' : 'Sign In to Confirm'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default BookingModal;
