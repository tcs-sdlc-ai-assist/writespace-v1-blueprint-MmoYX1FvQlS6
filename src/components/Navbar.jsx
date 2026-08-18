import { useState } from 'react';
import {
  Link,
  NavLink,
  useNavigate,
} from 'react-router-dom';
import { clearSession, getSession } from '../utils/auth';
import { ROLES } from '../utils/constants';
import { getAvatar } from './Avatar';

const baseLinkClasses =
  'rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2';

function getLinkClasses({ isActive }) {
  return `${baseLinkClasses} ${
    isActive
      ? 'bg-indigo-100 text-indigo-800'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`;
}

export function Navbar() {
  const navigate = useNavigate();
  const session = getSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const isAdmin = session?.role === ROLES.ADMIN;
  const dashboardPath = isAdmin ? '/admin' : '/blogs';
  const navigationLinks = isAdmin
    ? [
        { label: 'Dashboard', to: '/admin', end: true },
        { label: 'Blogs', to: '/blogs', end: true },
        { label: 'Write', to: '/write', end: true },
        { label: 'Users', to: '/users', end: true },
      ]
    : [
        { label: 'Blogs', to: '/blogs', end: true },
        { label: 'Write', to: '/write', end: true },
      ];

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  function handleLogout() {
    setLogoutError('');

    const result = clearSession();

    if (!result.ok) {
      setLogoutError(
        'Unable to log out because browser storage is unavailable. Please try again.',
      );
      return;
    }

    closeMobileMenu();
    navigate('/login', { replace: true });
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          className="inline-flex shrink-0 items-center gap-2 rounded-md text-lg font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          onClick={closeMobileMenu}
          to={dashboardPath}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white"
          >
            W
          </span>
          <span>WriteSpace</span>
        </Link>

        <button
          aria-controls="authenticated-navigation-menu"
          aria-expanded={isMobileMenuOpen}
          aria-label={
            isMobileMenuOpen
              ? 'Close navigation menu'
              : 'Open navigation menu'
          }
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 md:hidden"
          onClick={() => setIsMobileMenuOpen((isOpen) => !isOpen)}
          type="button"
        >
          {isMobileMenuOpen ? (
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M6 6l12 12M18 6 6 18"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M4 7h16M4 12h16M4 17h16"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
              />
            </svg>
          )}
        </button>

        <div
          className={`${
            isMobileMenuOpen ? 'flex' : 'hidden'
          } w-full flex-col gap-3 border-t border-slate-200 pt-3 md:flex md:w-auto md:flex-row md:items-center md:border-0 md:pt-0`}
          id="authenticated-navigation-menu"
        >
          <div className="flex flex-col gap-1 md:flex-row md:items-center">
            {navigationLinks.map((link) => (
              <NavLink
                className={getLinkClasses}
                end={link.end}
                key={link.to}
                onClick={closeMobileMenu}
                to={link.to}
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-200 pt-3 md:ml-2 md:flex-row md:items-center md:border-l md:border-t-0 md:pl-4 md:pt-0">
            {session ? (
              <div
                aria-label={`Signed in as ${session.displayName}`}
                className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 px-2 py-1.5"
              >
                {getAvatar(session.role)}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {session.displayName}
                  </p>
                  <p className="text-xs capitalize text-slate-500">
                    {session.role}
                  </p>
                </div>
              </div>
            ) : null}

            <button
              aria-describedby={
                logoutError ? 'navbar-logout-error' : undefined
              }
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              onClick={handleLogout}
              type="button"
            >
              Logout
            </button>
          </div>

          {logoutError ? (
            <p
              className="text-sm font-medium text-red-700 md:max-w-64"
              id="navbar-logout-error"
              role="alert"
            >
              {logoutError}
            </p>
          ) : null}
        </div>
      </nav>
    </header>
  );
}