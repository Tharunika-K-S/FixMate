import { useState } from 'react';
import { CheckCircle2, ShieldCheck, Wrench } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ProviderRegisterForm from '../../components/auth/ProviderRegisterForm';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathByRole } from '../../utils/roleRedirect';

function ProviderRegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setServerError('');
    setIsLoading(true);
    try {
      const response = await register(payload);
      navigate(getDashboardPathByRole(response.data.user.role), { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to submit provider application.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl bg-navy-900 p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-100">
              <Wrench className="h-3.5 w-3.5 text-accent-500" />
              Partner With FixMate India
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Become a Service Provider
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-300">
              Plumbers, electricians, AC technicians, carpenters, painters, and cleaning pros across
              Tamil Nadu — register your profile and start receiving verified customer bookings.
            </p>
          </div>
          <div className="shrink-0 space-y-2 rounded-2xl border border-white/15 bg-white/5 p-4 text-xs text-slate-200">
            <p className="flex items-center gap-2 font-semibold text-white">
              <ShieldCheck className="h-4 w-4 text-accent-500" />
              Onboarding Workflow
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              1. Submit application &amp; service areas
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              2. Admin verifies &amp; approves account
            </p>
            <p className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              3. Publish services &amp; receive bookings
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <ProviderRegisterForm
          onSubmit={handleSubmit}
          isLoading={isLoading}
          serverError={serverError}
        />

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-5 text-sm text-slate-600 sm:flex-row">
          <span>
            Looking to book a service as a homeowner?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Customer Registration
            </Link>
          </span>
          <span>
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign In
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
}

export default ProviderRegisterPage;
