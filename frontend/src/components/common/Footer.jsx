import { Mail, MapPin, Phone, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-accent-500">
                <Wrench className="h-4.5 w-4.5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Fix<span className="text-brand-500">Mate</span>
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Tamil Nadu&apos;s trusted home maintenance marketplace connecting families across
              Coimbatore, Chennai, Madurai, Trichy, and across India with verified local experts.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-emerald-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              30-Day FixMate Service Warranty
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">Popular Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/services?q=Pipe" className="hover:text-white">
                  Plumbing &amp; Pipe Repair
                </Link>
              </li>
              <li>
                <Link to="/services?q=Fan" className="hover:text-white">
                  Electrical &amp; Wiring
                </Link>
              </li>
              <li>
                <Link to="/services?q=AC" className="hover:text-white">
                  AC &amp; Appliance Repair
                </Link>
              </li>
              <li>
                <Link to="/services?q=Cleaning" className="hover:text-white">
                  Deep Home Cleaning
                </Link>
              </li>
              <li>
                <Link to="/services?q=Pest" className="hover:text-white">
                  Pest Control &amp; Painting
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/services" className="hover:text-white">
                  Browse Services in Tamil Nadu
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-white">
                  About FixMate
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link to="/become-provider" className="hover:text-white">
                  Become a Service Provider
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Customer Registration
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold tracking-wide text-white uppercase">Support (India)</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-accent-500" />
                <span>+91 98400 00000</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-accent-500" />
                <span>support@fixmate.in</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />
                <span>Avinashi Road, Peelamedu, Coimbatore, Tamil Nadu 641004</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} FixMate Home Services India. All rights reserved.</p>
          <div className="flex gap-5">
            <span>Admin-Verified Technicians</span>
            <span>Upfront ₹ Pricing</span>
            <span>Tamil Nadu &amp; Pan-India Support</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
