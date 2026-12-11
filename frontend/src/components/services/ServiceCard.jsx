import { Clock, MapPin, ShieldCheck, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/formatters';
import Badge from '../common/Badge';
import Button from '../common/Button';
import RatingStars from '../common/RatingStars';
import SafeImage from '../common/SafeImage';

function ServiceCard({ service, onBook }) {
  const categoryName = service?.category?.name || 'Home Service';
  const providerId = service?.provider?._id || service?.provider;
  const providerName = service?.provider?.name || 'Verified Pro';
  const rating = service?.providerProfile?.rating ?? 0;
  const reviewCount = service?.providerProfile?.totalReviews ?? 0;
  const cityLabel =
    service?.city ||
    service?.providerProfile?.city ||
    service?.provider?.city ||
    'Tamil Nadu';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <SafeImage
          src={service?.image}
          alt={service?.title || 'Service image'}
          className="h-full w-full transition duration-500 group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <Badge variant="navy" className="bg-navy-900/90 backdrop-blur-xs">
            {categoryName}
          </Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-bold text-navy-900 transition group-hover:text-brand-600">
          {service?.title}
        </h3>

        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{service?.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {rating > 0 ? (
            <RatingStars rating={rating} reviewCount={reviewCount} />
          ) : (
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              Verified Pro
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-slate-400" />
            {service?.duration || '60 mins'}
          </span>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 truncate font-medium">
            <User className="h-3.5 w-3.5 text-brand-600" />
            {providerName}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-accent-500" />
            {cityLabel}
          </span>
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
            <div>
              <span className="block text-[11px] font-medium text-slate-500">Starting at</span>
              <span className="text-lg font-bold text-navy-900">{formatINR(service?.price)}</span>
            </div>

            <div className="flex items-center gap-2">
              {providerId && (
                <Link
                  to={`/providers/${providerId}`}
                  className="rounded-lg px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                >
                  View Pro
                </Link>
              )}
              <Button size="sm" onClick={() => onBook?.(service)}>
                Book Now
              </Button>
            </div>
          </div>
          <div className="mt-2 flex items-center gap-1 text-[11px] font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            30-day FixMate service warranty
          </div>
        </div>
      </div>
    </article>
  );
}

export default ServiceCard;
