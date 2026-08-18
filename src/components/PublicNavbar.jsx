import { Link } from 'react-router-dom';
import { getSession } from '../utils/auth';
import { ROLES } from '../utils/constants';
import { getAvatar } from './Avatar';

export function PublicNavbar() {
  const session = getSession();
  const dashboardPath =
    session?.role === ROLES.ADMIN ? '/admin' : '/blogs';

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          className="inline-flex shrink-0 items-center gap-2 rounded-md text-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          to="/"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white"
          >
            W
          </span>
          <span>WriteSpace</span>
        </Link>

        {session ? (
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <div
              aria-label={`Signed in as ${session.displayName}`}
              className="flex min-w-0 items-center gap-2"
            >
              {getAvatar(session.role)}
              <span className="hidden max-w-40 truncate text-sm font-medium text-slate-700 sm:block">
                {session.displayName}
              </span>
            </div>
            <Link
              className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 sm:px-4"
              to={dashboardPath}
            >
              Dashboard
            </Link>
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              to="/login"
            >
              Login
            </Link>
            <Link
              className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 sm:px-4"
              to="/register"
            >
              Get Started
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}