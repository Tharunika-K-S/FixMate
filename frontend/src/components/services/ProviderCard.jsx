import { BadgeCheck, Briefcase, Clock, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/formatters';
import RatingStars from '../common/RatingStars';
import SafeImage from '../common/SafeImage';

function ProviderCard({ provider }) {
  const skills = Array.isArray(provider?.skills) ? provider.skills : [];
  const areas = Array.isArray(provider?.serviceAreas) ? provider.serviceAreas : [];
  const locationLabel =
    [provider?.area, provider?.city].filter(Boolean).join(', ') ||
    areas[0] ||
    provider?.address ||
    'Tamil Nadu';
  const isAvailable = provider?.availability?.isAvailable !== false;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start gap-4">
        <SafeImage
          src={provider?.profileImage}
          alt={provider?.name || 'Service provider'}
          className="h-16 w-16 shrink-0 rounded-xl border border-slate-200"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-base font-bold text-navy-900">{provider?.name}</h3>
            {provider?.isVerified && (
              <BadgeCheck
                className="h-4 w-4 shrink-0 text-brand-600"
                aria-label="Verified professional"
              />
            )}
          </div>
          <p className="truncate text-xs font-medium text-slate-600">
            {provider?.serviceCategoryName || skills[0] || 'Home Maintenance Specialist'}
          </p>
          <div className="mt-2">
            {provider?.totalReviews > 0 ? (
              <RatingStars rating={provider.rating} reviewCount={provider.totalReviews} />
            ) : (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                Approved Pro
              </span>
            )}
          </div>
        </div>
      </div>

      <p className="mt-3.5 line-clamp-2 text-sm text-slate-600">
        {provider?.bio || 'Admin-verified FixMate home maintenance professional.'}
      </p>

      {skills.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700"
            >
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <Briefcase className="h-3.5 w-3.5 text-navy-700" />
          <span>{provider?.experience ?? 0}+ yrs exp</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-accent-500" />
          <span className="truncate">{locationLabel}</span>
        </div>
        <div className="col-span-2 flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5 text-brand-600" />
          <span>{isAvailable ? 'Available for bookings' : 'Currently unavailable'}</span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
        <div>
          {provider?.expectedCharges > 0 ? (
            <>
              <span className="block text-[10px] text-slate-500">Starts at</span>
              <span className="text-sm font-bold text-navy-900">
                {formatINR(provider.expectedCharges)}
              </span>
            </>
          ) : (
            <span className="text-xs font-medium text-slate-500">
              {areas.length > 0 ? `${areas.length} service area(s)` : 'Verified Pro'}
            </span>
          )}
        </div>
        <Link
          to={`/providers/${provider?._id}`}
          className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          View Profile &amp; Book
        </Link>
      </div>
    </article>
  );
}

export default ProviderCard;
