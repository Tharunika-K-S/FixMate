import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  LogOut,
  Menu,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getRoleDashboardStatus } from '../../api/authApi';
import { useAuth } from '../../hooks/useAuth';
import Alert from '../common/Alert';

function DashboardLayout({
  roleKey,
  portalName,
  navItems = [],
  activeTab,
  onTabChange,
  headerAction = null,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rbacStatus, setRbacStatus] = useState('');
  const [rbacError, setRbacError] = useState('');

  useEffect(() => {
    const verifyAccess = async () => {
      try {
        const res = await getRoleDashboardStatus(roleKey);
        setRbacStatus(res.message);
      } catch (err) {
        setRbacError(err.message || 'Failed to verify role permissions');
      }
    };
    verifyAccess();
  }, [roleKey]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-slate-300">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-accent-500">
            <Wrench className="h-4.5 w-4.5" />
          </span>
          <div>
            <span className="font-display text-base font-extrabold text-white">
              Fix<span className="text-brand-500">Mate</span>
            </span>
            <p className="text-[11px] font-medium text-slate-400">{portalName}</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5">
        {navItems.map(({ id, label, icon: Icon, badge }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                onTabChange(id);
                setSidebarOpen(false);
              }}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-brand-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                {Icon && (
                  <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                )}
                {label}
              </span>
              {badge !== undefined && badge !== null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-accent-500 text-white'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-white/10 p-4">
        <Link
          to="/services"
          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <span>Marketplace</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>

        <div className="flex items-center gap-3 rounded-xl bg-navy-950/60 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/20 text-brand-500">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{user?.name}</p>
            <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 py-2 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  const activeNav = navItems.find((item) => item.id === activeTab);

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-navy-950/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative z-10 w-68 max-w-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-navy-900 sm:text-xl">
                {activeNav?.label || portalName}
              </h1>
              <p className="text-xs text-slate-500">Signed in as {user?.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {rbacStatus && (
              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 md:inline-flex">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {rbacStatus}
              </span>
            )}
            {headerAction}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {rbacError && <Alert variant="error" message={rbacError} className="mb-5" />}
          {children}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
