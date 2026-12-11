import { Award, CheckCircle2, MapPin, ShieldCheck, Users, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import Badge from '../components/common/Badge';

function AboutPage() {
  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Admin-Verified Technicians',
      description:
        'Every plumber, electrician, carpenter, and AC mechanic submits credentials and passes Admin review before accepting bookings.',
    },
    {
      icon: Award,
      title: 'Transparent ₹ Pricing',
      description:
        'Standardized starting rates in Indian Rupees displayed upfront so households never face surprise visit charges.',
    },
    {
      icon: MapPin,
      title: 'Built for Tamil Nadu & India',
      description:
        'Serving 18+ Tamil Nadu cities and towns including Coimbatore, Chennai, Madurai, Trichy, Salem, and Tiruppur.',
    },
    {
      icon: Users,
      title: 'Empowering Skilled Trades',
      description:
        'Local independent technicians build verified reputations through genuine customer ratings and steady local bookings.',
    },
  ];

  return (
    <div className="bg-slate-50 pb-16">
      <section className="bg-navy-900 py-14 text-white">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Badge variant="orange">About FixMate India</Badge>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Reliable Home Maintenance, Built for Indian Households.
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            FixMate connects homeowners across Tamil Nadu and major Indian cities with verified,
            experienced service professionals — combining transparent pricing, real-time booking
            tracking, and accountable service quality.
          </p>
        </div>
      </section>

      <section className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-2">
          {pillars.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-accent-500">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy-900">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="text-xl font-bold text-navy-900">Ready to experience FixMate?</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  8 complete home maintenance categories
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Dedicated portals for Customers, Technicians, and Admins
                </li>
              </ul>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/services"
                className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
              >
                Browse Services
              </Link>
              <Link
                to="/become-provider"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
              >
                <Wrench className="h-4 w-4 text-accent-500" />
                Join as a Provider
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
