import { Calendar, Clock, IndianRupee, MapPin, Phone, User, X } from 'lucide-react';
import { formatINR, formatIndianDate } from '../../utils/formatters';
import { StatusBadge } from '../common/Badge';
import Button from '../common/Button';

function BookingDetailsModal({ isOpen, onClose, booking }) {
  if (!isOpen || !booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 bg-navy-900 px-6 py-4 text-white">
          <div>
            <span className="text-[11px] font-semibold tracking-wide text-accent-400 uppercase">
              Booking Details
            </span>
            <h3 className="text-base font-bold">{booking.service?.title || 'Home Service'}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking details"
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3">
            <div>
              <p className="text-[11px] text-slate-500">Booking ID</p>
              <p className="font-mono text-xs font-semibold text-navy-900">{booking._id}</p>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-brand-600" />
                Scheduled Date
              </div>
              <p className="mt-1 font-bold text-navy-900">
                {formatIndianDate(booking.bookingDate)}
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                <Clock className="h-3 w-3" />
                {booking.bookingTime}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <IndianRupee className="h-3.5 w-3.5 text-emerald-600" />
                Pricing &amp; Payment
              </div>
              <p className="mt-1 font-bold text-navy-900">{formatINR(booking.totalPrice)}</p>
              <p className="mt-0.5 text-xs capitalize text-slate-600">
                Payment: {booking.paymentStatus || 'pending'}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {booking.customer?.name && (
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <User className="h-3.5 w-3.5 text-navy-700" />
                  Customer
                </div>
                <p className="mt-1 font-semibold text-navy-900">{booking.customer.name}</p>
                {booking.customer.phone && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                    <Phone className="h-3 w-3" />
                    {booking.customer.phone}
                  </p>
                )}
              </div>
            )}

            {booking.provider?.name && (
              <div className="rounded-xl border border-slate-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                  <User className="h-3.5 w-3.5 text-accent-500" />
                  Service Provider
                </div>
                <p className="mt-1 font-semibold text-navy-900">{booking.provider.name}</p>
                {booking.provider.phone && (
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-600">
                    <Phone className="h-3 w-3" />
                    {booking.provider.phone}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-accent-500" />
              Service Address
            </div>
            <p className="mt-1 text-xs leading-relaxed text-navy-900">
              {booking.address}
              {[booking.area, booking.city].filter(Boolean).length > 0
                ? ` (${[booking.area, booking.city].filter(Boolean).join(', ')})`
                : ''}
            </p>
          </div>

          {booking.description && (
            <div className="rounded-xl bg-slate-50 p-3.5">
              <p className="text-xs font-semibold text-slate-500">Problem Description</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">{booking.description}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-100 px-6 py-3.5">
          <Button variant="outline" size="sm" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

export default BookingDetailsModal;
