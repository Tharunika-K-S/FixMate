import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPathByRole } from '../utils/roleRedirect';

function UnauthorizedPage() {
  const { isAuthenticated, role } = useAuth();
  const fallbackPath = isAuthenticated ? getDashboardPathByRole(role) : '/login';

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
        <ShieldAlert className="h-7 w-7" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-navy-900">Access Restricted</h1>
      <p className="mt-2 text-sm text-slate-600">
        Your current role does not have permission to view this dashboard or page.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          to={fallbackPath}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          {isAuthenticated ? 'Go to My Dashboard' : 'Go to Sign In'}
        </Link>
        <Link
          to="/"
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50"
        >
          Back Home
        </Link>
      </div>
    </div>
  );
}

export default UnauthorizedPage;
