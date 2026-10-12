import { useEffect } from 'react';
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { CalendarDays, List, Settings, Wallet } from 'lucide-react';
import Alert from '../ui/Alert.jsx';
import Skeleton from '../ui/Skeleton.jsx';
import { useAdminMe, useLogout } from '../../hooks/useAdminAuth.js';
import { useAdminSummary } from '../../hooks/useAdminQueries.js';
import { content } from '../../lib/content.js';

const tabs = [
  { to: '/admin', label: 'Today', icon: CalendarDays, end: true },
  { to: '/admin/payments', label: 'Payments', icon: Wallet, countKey: 'awaitingReview' },
  { to: '/admin/bookings', label: 'Bookings', icon: List },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

const tabClass = ({ isActive }) =>
  `label flex min-h-14 flex-1 items-center justify-center gap-2 border-t-2 md:min-h-11 md:flex-none md:justify-start md:rounded-lg md:border-t-0 md:px-4 ${
    isActive ? 'border-accent text-accent md:bg-surface-2' : 'border-transparent text-muted hover:text-text'
  }`;

// Wraps every admin page: checks the session first, then shows the page inside the admin frame.
// This guard is for convenience only. The real protection is on the server, where every
// /api/admin route refuses requests without a valid session.
export default function AdminLayout() {
  const { data: admin, isPending, isError, error } = useAdminMe();
  const logout = useLogout();
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: summary } = useAdminSummary();
  const awaiting = summary?.awaitingReview ?? 0;

  // Show the number of payments waiting in the browser tab too, for when the panel is in the background.
  useEffect(() => {
    document.title = `${awaiting > 0 ? `(${awaiting}) ` : ''}Admin · ${content.hallName}`;
    return () => {
      document.title = content.hallName;
    };
  }, [awaiting]);

  // Pressing Back can bring a page back exactly as it was left, frozen in the browser's
  // back/forward cache, without running any code. After a logout that would put an admin
  // screen back on display. When that happens, forget everything and ask the server again.
  useEffect(() => {
    const onPageShow = (event) => {
      if (event.persisted) queryClient.resetQueries({ queryKey: ['admin'] });
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, [queryClient]);

  if (isPending) {
    return (
      <div className="container-page py-10">
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (isError && error.status === 401) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (isError) {
    return (
      <div className="container-page py-10">
        <Alert>We could not reach the server. Check your connection and refresh the page.</Alert>
      </div>
    );
  }

  const handleLogout = () => logout.mutate(undefined, { onSettled: () => navigate('/admin/login', { replace: true }) });

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_1fr]">
      {/* Bottom tab bar on phones, sidebar from tablet up. */}
      <nav
        aria-label="Admin"
        className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] md:static md:flex-col md:gap-1 md:border-r md:border-t-0 md:p-4"
      >
        <Link to="/" className="hidden px-4 pb-6 pt-2 text-lg font-black uppercase tracking-tight md:block">
          {content.hallName}
          <span className="text-accent">.</span>
        </Link>
        {tabs.map((tab) => (
          <NavLink key={tab.to} to={tab.to} end={tab.end} className={tabClass}>
            {/* On phones four labels already fill the bar, so the icons show from tablet up. */}
            <tab.icon className="hidden h-4 w-4 md:block" />
            {tab.label}
            {summary?.[tab.countKey] > 0 && (
              <span className="rounded-full bg-accent px-2 py-0.5 text-accent-ink">
                {summary[tab.countKey]}
                <span className="sr-only"> waiting</span>
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="min-w-0 pb-24 md:pb-0">
        <header className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 md:px-8">
          <p className="label text-muted">
            Admin · <span className="text-text">{admin.username}</span>
          </p>
          <button
            type="button"
            onClick={handleLogout}
            disabled={logout.isPending}
            className="label min-h-11 text-muted hover:text-text"
          >
            {logout.isPending ? 'Logging out…' : 'Log out'}
          </button>
        </header>

        <main className="px-5 py-8 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
