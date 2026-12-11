import { useState } from 'react';
import { ArrowRight, CheckCircle2, UserPlus, Wrench } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import RegisterForm from '../../components/auth/RegisterForm';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathByRole } from '../../utils/roleRedirect';

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleRegister = async (payload) => {
    setServerError('');
    setIsLoading(true);
    try {
      const response = await register(payload);
      const userRole = response.data.user.role;
      navigate(getDashboardPathByRole(userRole), { replace: true });
    } catch (error) {
      setServerError(error.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        <div className="hidden flex-col justify-between bg-navy-900 p-8 text-white lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-100">
              <UserPlus className="h-3.5 w-3.5 text-accent-500" />
              Customer Account
            </span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight">
              Book trusted home technicians across Tamil Nadu &amp; India.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Create your customer account in seconds to discover verified plumbers, electricians,
              AC mechanics, and deep cleaning teams near you.
            </p>
          </div>

          <div className="space-y-4">
            <ul className="space-y-3 border-t border-white/15 pt-6 text-xs text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                Upfront ₹ pricing with zero hidden inspection fees
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-accent-500" />
                30-day FixMate service warranty on every booking
              </li>
            </ul>

            <Link
              to="/become-provider"
              className="flex items-center justify-between rounded-2xl border border-white/15 bg-white/10 p-4 text-xs transition hover:bg-white/15"
            >
              <div className="flex items-center gap-2.5">
                <Wrench className="h-4 w-4 text-accent-400" />
                <div>
                  <p className="font-bold text-white">Are you a Service Professional?</p>
                  <p className="text-slate-300">Apply on our Provider Onboarding page</p>
                </div>
              </div>
              <ArrowRight className="h-4 w-4 text-accent-400" />
            </Link>
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold text-navy-900">Customer Registration</h1>
              <p className="mt-1 text-sm text-slate-500">
                Sign up to book verified home maintenance services.
              </p>
            </div>
            <Link
              to="/become-provider"
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent-50 px-3 py-2 text-xs font-bold text-accent-600 hover:bg-accent-100 lg:hidden"
            >
              <Wrench className="h-3.5 w-3.5" />
              Register as Provider
            </Link>
          </div>

          <RegisterForm onSubmit={handleRegister} isLoading={isLoading} serverError={serverError} />

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
