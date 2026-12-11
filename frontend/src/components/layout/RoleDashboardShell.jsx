import { useEffect, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, User } from 'lucide-react';
import { getRoleDashboardStatus } from '../../api/authApi';
import Alert from '../common/Alert';
import { useAuth } from '../../hooks/useAuth';

function RoleDashboardShell({ title, subtitle, roleKey, children }) {
  const { user } = useAuth();
  const [apiStatus, setApiStatus] = useState('');
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await getRoleDashboardStatus(roleKey);
        setApiStatus(res.message);
      } catch (error) {
        setApiError(error.message || 'Unable to verify protected role endpoint');
      }
    };

    verifyAccess();
  }, [roleKey]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
              {user?.role} Portal
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">{title}</h1>
            <p className="mt-1 text-sm text-slate-600">{subtitle}</p>
          </div>
          {apiStatus && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {apiStatus}
            </div>
          )}
        </div>

        {apiError && <Alert variant="error" message={apiError} className="mt-4" />}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <User className="h-4 w-4 text-blue-600" />
              Full Name
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{user?.name}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Mail className="h-4 w-4 text-blue-600" />
              Email
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">{user?.email}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Phone className="h-4 w-4 text-blue-600" />
              Phone
            </div>
            <p className="mt-1 text-sm font-semibold text-slate-900">{user?.phone}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <MapPin className="h-4 w-4 text-blue-600" />
              Address
            </div>
            <p className="mt-1 truncate text-sm font-semibold text-slate-900">
              {user?.address || 'Not provided'}
            </p>
          </div>
        </div>

        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}

export default RoleDashboardShell;
