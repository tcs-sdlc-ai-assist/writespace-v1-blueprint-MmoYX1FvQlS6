import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserRow } from '../components/UserRow';
import { getSession } from '../utils/auth';
import {
  DEFAULT_ADMIN,
  ROLES,
  UI_LIMITS,
  USERNAME_PATTERN,
} from '../utils/constants';
import { getUsers, saveUsers } from '../utils/storage';

const EMPTY_ERRORS = Object.freeze({
  displayName: '',
  username: '',
  password: '',
  role: '',
});

function validateUser({
  displayName,
  password,
  role,
  username,
}) {
  const errors = { ...EMPTY_ERRORS };

  if (!displayName) {
    errors.displayName = 'Display name is required.';
  } else if (
    displayName.length > UI_LIMITS.DISPLAY_NAME_MAX_LENGTH
  ) {
    errors.displayName = `Display name must be ${UI_LIMITS.DISPLAY_NAME_MAX_LENGTH} characters or fewer.`;
  }

  if (!username) {
    errors.username = 'Username is required.';
  } else if (
    username.length < UI_LIMITS.USERNAME_MIN_LENGTH ||
    username.length > UI_LIMITS.USERNAME_MAX_LENGTH
  ) {
    errors.username = `Username must be between ${UI_LIMITS.USERNAME_MIN_LENGTH} and ${UI_LIMITS.USERNAME_MAX_LENGTH} characters.`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username =
      'Username may contain only letters, numbers, underscores, and hyphens.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < UI_LIMITS.PASSWORD_MIN_LENGTH) {
    errors.password = `Password must be at least ${UI_LIMITS.PASSWORD_MIN_LENGTH} characters.`;
  }

  if (role !== ROLES.USER && role !== ROLES.ADMIN) {
    errors.role = 'Select a valid account role.';
  }

  return errors;
}

function hasValidationErrors(errors) {
  return Object.values(errors).some(Boolean);
}

function sortUsersByName(users) {
  return users.slice().sort((firstUser, secondUser) =>
    firstUser.displayName.localeCompare(secondUser.displayName, 'en', {
      sensitivity: 'base',
    }),
  );
}

export default function UserManagement() {
  const navigate = useNavigate();
  const session = getSession();
  const [users, setUsers] = useState([]);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.USER);
  const [errors, setErrors] = useState({ ...EMPTY_ERRORS });
  const [storageError, setStorageError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setUsers(sortUsersByName(getUsers()));
    setIsLoaded(true);
  }, []);

  function clearFieldError(fieldName) {
    setErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: '',
    }));
    setStorageError('');
    setSuccessMessage('');
  }

  function resetForm() {
    setDisplayName('');
    setUsername('');
    setPassword('');
    setRole(ROLES.USER);
    setErrors({ ...EMPTY_ERRORS });
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStorageError('');
    setSuccessMessage('');

    const currentSession = getSession();

    if (currentSession?.role !== ROLES.ADMIN) {
      navigate('/blogs', { replace: true });
      return;
    }

    const normalizedDisplayName = displayName.trim();
    const normalizedUsername = username.trim();
    const validationErrors = validateUser({
      displayName: normalizedDisplayName,
      password,
      role,
      username: normalizedUsername,
    });

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const currentUsers = getUsers();
    const normalizedUsernameForComparison =
      normalizedUsername.toLowerCase();
    const usernameExists =
      normalizedUsernameForComparison ===
        DEFAULT_ADMIN.username.toLowerCase() ||
      currentUsers.some(
        (user) =>
          user.username.toLowerCase() ===
          normalizedUsernameForComparison,
      );

    if (usernameExists) {
      setErrors({
        ...validationErrors,
        username: 'That username is already in use.',
      });
      return;
    }

    let userId;
    let createdAt;

    try {
      userId = window.crypto.randomUUID();
      createdAt = new Date().toISOString();
    } catch {
      setStorageError(
        'Unable to create this account in this browser. Please try again.',
      );
      return;
    }

    if (
      typeof userId !== 'string' ||
      userId.trim().length === 0 ||
      userId === DEFAULT_ADMIN.userId ||
      currentUsers.some((user) => user.id === userId)
    ) {
      setStorageError(
        'Unable to create a unique account identifier. Please try again.',
      );
      return;
    }

    const newUser = {
      id: userId,
      displayName: normalizedDisplayName,
      username: normalizedUsername,
      password,
      role,
      createdAt,
    };
    const nextUsers = [...currentUsers, newUser];
    const saveResult = saveUsers(nextUsers);

    if (!saveResult.ok) {
      setStorageError(
        'Unable to create this account because browser storage is unavailable or full. Please free some storage or adjust your browser settings and try again.',
      );
      return;
    }

    setUsers(sortUsersByName(nextUsers));
    resetForm();
    setSuccessMessage(
      `${newUser.displayName} was added successfully.`,
    );
  }

  function handleDelete(userId) {
    setStorageError('');
    setSuccessMessage('');

    const currentSession = getSession();

    if (currentSession?.role !== ROLES.ADMIN) {
      navigate('/blogs', { replace: true });
      return;
    }

    if (
      userId === DEFAULT_ADMIN.userId ||
      userId === currentSession.userId
    ) {
      setStorageError(
        'This account is protected and cannot be deleted.',
      );
      return;
    }

    const currentUsers = getUsers();
    const selectedUser = currentUsers.find(
      (user) => user.id === userId,
    );

    if (!selectedUser) {
      setUsers(sortUsersByName(currentUsers));
      setStorageError(
        'This account could not be found. It may already have been deleted.',
      );
      return;
    }

    const nextUsers = currentUsers.filter(
      (user) => user.id !== selectedUser.id,
    );
    const saveResult = saveUsers(nextUsers);

    if (!saveResult.ok) {
      setStorageError(
        'Unable to delete this account because browser storage is unavailable or full. Please try again.',
      );
      return;
    }

    setUsers(sortUsersByName(nextUsers));
    setSuccessMessage(
      `${selectedUser.displayName} was deleted successfully.`,
    );
  }

  if (!isLoaded) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div
          aria-live="polite"
          className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-600 sm:px-6 lg:px-8"
          role="status"
        >
          Loading accounts…
        </div>
      </main>
    );
  }

  const listedUsers = [DEFAULT_ADMIN, ...users];

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <header>
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
            Admin controls
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            User management
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            Create and manage the local accounts available in this
            browser.
          </p>
        </header>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
          <section
            aria-labelledby="create-user-heading"
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <h2
              className="text-xl font-bold text-slate-900"
              id="create-user-heading"
            >
              Create a local account
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              New credentials are stored only in this browser. Do not
              use a real password.
            </p>

            <form
              className="mt-6 space-y-5"
              noValidate
              onSubmit={handleSubmit}
            >
              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="user-display-name"
                >
                  Display name
                </label>
                <input
                  aria-describedby={
                    errors.displayName
                      ? 'user-display-name-error'
                      : undefined
                  }
                  aria-invalid={Boolean(errors.displayName)}
                  autoComplete="off"
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  id="user-display-name"
                  maxLength={UI_LIMITS.DISPLAY_NAME_MAX_LENGTH}
                  name="displayName"
                  onChange={(event) => {
                    setDisplayName(event.target.value);
                    clearFieldError('displayName');
                  }}
                  placeholder="Enter a display name"
                  required
                  type="text"
                  value={displayName}
                />
                {errors.displayName ? (
                  <p
                    className="mt-2 text-sm font-medium text-red-700"
                    id="user-display-name-error"
                  >
                    {errors.displayName}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="user-username"
                >
                  Username
                </label>
                <input
                  aria-describedby={
                    errors.username
                      ? 'user-username-error'
                      : 'user-username-help'
                  }
                  aria-invalid={Boolean(errors.username)}
                  autoCapitalize="none"
                  autoComplete="off"
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  id="user-username"
                  maxLength={UI_LIMITS.USERNAME_MAX_LENGTH}
                  name="username"
                  onChange={(event) => {
                    setUsername(event.target.value);
                    clearFieldError('username');
                  }}
                  placeholder="Choose a username"
                  required
                  spellCheck="false"
                  type="text"
                  value={username}
                />
                {errors.username ? (
                  <p
                    className="mt-2 text-sm font-medium text-red-700"
                    id="user-username-error"
                  >
                    {errors.username}
                  </p>
                ) : (
                  <p
                    className="mt-2 text-xs leading-5 text-slate-500"
                    id="user-username-help"
                  >
                    Use 3–32 letters, numbers, underscores, or hyphens.
                  </p>
                )}
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="user-password"
                >
                  Password
                </label>
                <input
                  aria-describedby={
                    errors.password
                      ? 'user-password-error'
                      : 'user-password-help'
                  }
                  aria-invalid={Boolean(errors.password)}
                  autoComplete="new-password"
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  id="user-password"
                  name="password"
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearFieldError('password');
                  }}
                  placeholder="Create a temporary password"
                  required
                  type="password"
                  value={password}
                />
                {errors.password ? (
                  <p
                    className="mt-2 text-sm font-medium text-red-700"
                    id="user-password-error"
                  >
                    {errors.password}
                  </p>
                ) : (
                  <p
                    className="mt-2 text-xs leading-5 text-slate-500"
                    id="user-password-help"
                  >
                    Use at least {UI_LIMITS.PASSWORD_MIN_LENGTH}{' '}
                    characters.
                  </p>
                )}
              </div>

              <div>
                <label
                  className="block text-sm font-semibold text-slate-800"
                  htmlFor="user-role"
                >
                  Role
                </label>
                <select
                  aria-describedby={
                    errors.role ? 'user-role-error' : 'user-role-help'
                  }
                  aria-invalid={Boolean(errors.role)}
                  className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                  id="user-role"
                  name="role"
                  onChange={(event) => {
                    setRole(event.target.value);
                    clearFieldError('role');
                  }}
                  value={role}
                >
                  <option value={ROLES.USER}>User</option>
                  <option value={ROLES.ADMIN}>Admin</option>
                </select>
                {errors.role ? (
                  <p
                    className="mt-2 text-sm font-medium text-red-700"
                    id="user-role-error"
                  >
                    {errors.role}
                  </p>
                ) : (
                  <p
                    className="mt-2 text-xs leading-5 text-slate-500"
                    id="user-role-help"
                  >
                    Admins can manage every post and local account.
                  </p>
                )}
              </div>

              {storageError ? (
                <p
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700"
                  role="alert"
                >
                  {storageError}
                </p>
              ) : null}

              {successMessage ? (
                <p
                  className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium leading-6 text-emerald-700"
                  role="status"
                >
                  {successMessage}
                </p>
              ) : null}

              <button
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                type="submit"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2.5 21a6.5 6.5 0 0 1 13 0M19 8v6m-3-3h6"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                Create account
              </button>
            </form>
          </section>

          <section aria-labelledby="accounts-heading">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <h2
                  className="text-2xl font-bold tracking-tight text-slate-900"
                  id="accounts-heading"
                >
                  Local accounts
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  The built-in Admin and {users.length}{' '}
                  {users.length === 1
                    ? 'stored account'
                    : 'stored accounts'}{' '}
                  are available in this browser.
                </p>
              </div>
              <span className="inline-flex w-fit rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-indigo-700">
                {listedUsers.length}{' '}
                {listedUsers.length === 1 ? 'account' : 'accounts'}
              </span>
            </div>

            <div className="mt-5 md:overflow-hidden md:rounded-2xl md:border md:border-slate-200 md:bg-white md:shadow-sm">
              <table className="block w-full border-separate border-spacing-0 md:table">
                <caption className="sr-only">
                  Local WriteSpace accounts
                </caption>
                <thead className="hidden bg-slate-50 md:table-header-group">
                  <tr>
                    <th
                      className="border-b border-slate-200 px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500"
                      scope="col"
                    >
                      Account
                    </th>
                    <th
                      className="border-b border-slate-200 px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500"
                      scope="col"
                    >
                      Role
                    </th>
                    <th
                      className="border-b border-slate-200 px-6 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500"
                      scope="col"
                    >
                      Joined
                    </th>
                    <th
                      className="border-b border-slate-200 px-6 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500"
                      scope="col"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="block md:table-row-group">
                  {listedUsers.map((user) => (
                    <UserRow
                      key={user.id}
                      onDelete={handleDelete}
                      session={session}
                      user={user}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}