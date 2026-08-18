import PropTypes from 'prop-types';
import {
  DATE_FORMAT_OPTIONS,
  DEFAULT_ADMIN,
  ROLES,
} from '../utils/constants';
import { getAvatar } from './Avatar';

function formatUserDate(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat(
    'en-US',
    DATE_FORMAT_OPTIONS,
  ).format(date);
}

export function UserRow({
  currentUserId = null,
  onDelete,
  session = null,
  user,
}) {
  const activeUserId = session?.userId ?? currentUserId;
  const isDefaultAdmin = user.id === DEFAULT_ADMIN.userId;
  const isCurrentUser = user.id === activeUserId;
  const deleteDisabled = isDefaultAdmin || isCurrentUser;
  const deleteDisabledReason = isDefaultAdmin
    ? 'The default Admin account cannot be deleted.'
    : 'You cannot delete your currently signed-in account.';

  function handleDelete() {
    if (deleteDisabled) {
      return;
    }

    const confirmed = window.confirm(
      `Delete ${user.displayName}? This action cannot be undone.`,
    );

    if (confirmed) {
      onDelete(user.id);
    }
  }

  return (
    <tr className="mb-4 block overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm last:mb-0 md:mb-0 md:table-row md:rounded-none md:border-0 md:shadow-none">
      <td className="block px-4 pb-3 pt-4 align-middle md:table-cell md:border-b md:border-slate-200 md:px-6 md:py-4">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">
          Account
        </span>
        <div className="flex min-w-0 items-center gap-3">
          {getAvatar(user.role)}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              {user.displayName}
            </p>
            <p className="truncate text-sm text-slate-500">
              @{user.username}
            </p>
          </div>
        </div>
      </td>

      <td className="block px-4 py-3 align-middle md:table-cell md:border-b md:border-slate-200 md:px-6 md:py-4">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">
          Role
        </span>
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            user.role === ROLES.ADMIN
              ? 'bg-violet-100 text-violet-700'
              : 'bg-indigo-100 text-indigo-700'
          }`}
        >
          {user.role === ROLES.ADMIN ? 'Admin' : 'User'}
        </span>
      </td>

      <td className="block px-4 py-3 align-middle md:table-cell md:border-b md:border-slate-200 md:px-6 md:py-4">
        <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">
          Joined
        </span>
        {user.createdAt ? (
          <time
            className="text-sm text-slate-600"
            dateTime={user.createdAt}
          >
            {formatUserDate(user.createdAt)}
          </time>
        ) : (
          <span className="text-sm text-slate-600">
            Built-in account
          </span>
        )}
      </td>

      <td className="block px-4 pb-4 pt-3 align-middle md:table-cell md:border-b md:border-slate-200 md:px-6 md:py-4 md:text-right">
        <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500 md:hidden">
          Actions
        </span>
        <button
          aria-label={`Delete ${user.displayName}`}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400"
          disabled={deleteDisabled}
          onClick={handleDelete}
          title={deleteDisabled ? deleteDisabledReason : undefined}
          type="button"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            />
          </svg>
          Delete
        </button>
        {deleteDisabled ? (
          <p className="mt-2 text-xs text-slate-500 md:ml-auto md:max-w-56">
            {deleteDisabledReason}
          </p>
        ) : null}
      </td>
    </tr>
  );
}

UserRow.propTypes = {
  currentUserId: PropTypes.string,
  onDelete: PropTypes.func.isRequired,
  session: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    role: PropTypes.oneOf([ROLES.ADMIN, ROLES.USER]).isRequired,
  }),
  user: PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    role: PropTypes.oneOf([ROLES.ADMIN, ROLES.USER]).isRequired,
    createdAt: PropTypes.string,
  }).isRequired,
};