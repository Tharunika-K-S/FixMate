import { useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LoginForm from '../../components/auth/LoginForm';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPathByRole } from '../../utils/roleRedirect';

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleLogin = async (credentials) => {
    setServerError('');
    setIsLoading(true);
    try {
      const response = await login(credentials);
      const userRole = response.data.user.role;
      const fromPath = location.state?.from?.pathname;
      const targetPath = fromPath || getDashboardPathByRole(userRole);
      navigate(targetPath, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-12">
        {/* Left Brand Panel */}
        <div className="hidden flex-col justify-between bg-navy-900 p-8 text-white lg:col-span-5 lg:flex">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-accent-100">
              <ShieldCheck className="h-3.5 w-3.5 text-accent-500" />
              Secure Portal Access
            </span>
            <h2 className="mt-5 text-2xl font-extrabold tracking-tight">
              Your Home, Our Responsibility.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
              Manage active bookings, track service professionals in real time, and access your
              30-day service warranty certificates.
            </p>
          </div>

          <ul className="space-y-3 border-t border-white/15 pt-6 text-xs text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-500" />
              Role-protected portals for Customers, Pros &amp; Admins
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-500" />
              2,500+ background-verified home specialists
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-accent-500" />
              Upfront transparent pricing on every visit
            </li>
          </ul>
        </div>

        {/* Right Form */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl font-extrabold text-navy-900">Sign in to FixMate</h1>
            <p className="mt-1 text-sm text-slate-500">
              Enter your account credentials to continue to your dashboard.
            </p>
          </div>

          <LoginForm onSubmit={handleLogin} isLoading={isLoading} serverError={serverError} />

          <p className="mt-6 text-center text-sm text-slate-600">
            New to FixMate?{' '}
            <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
