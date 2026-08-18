import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import { getSession, setSession } from '../utils/auth';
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
  confirmPassword: '',
});

function validateRegistration({
  confirmPassword,
  displayName,
  password,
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

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

function hasValidationErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({ ...EMPTY_ERRORS });
  const [storageError, setStorageError] = useState('');

  if (session) {
    return (
      <Navigate
        replace
        to={session.role === ROLES.ADMIN ? '/admin' : '/blogs'}
      />
    );
  }

  function clearFieldError(fieldName) {
    setErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: '',
    }));
    setStorageError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStorageError('');

    const normalizedDisplayName = displayName.trim();
    const normalizedUsername = username.trim();
    const validationErrors = validateRegistration({
      confirmPassword,
      displayName: normalizedDisplayName,
      password,
      username: normalizedUsername,
    });

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const users = getUsers();
    const normalizedUsernameForComparison =
      normalizedUsername.toLowerCase();
    const usernameExists =
      normalizedUsernameForComparison ===
        DEFAULT_ADMIN.username.toLowerCase() ||
      users.some(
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

    try {
      userId = window.crypto.randomUUID();
    } catch {
      setStorageError(
        'Unable to create an account in this browser. Please try again.',
      );
      return;
    }

    if (
      typeof userId !== 'string' ||
      userId.trim().length === 0 ||
      users.some((user) => user.id === userId)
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
      role: ROLES.USER,
      createdAt: new Date().toISOString(),
    };
    const saveResult = saveUsers([...users, newUser]);

    if (!saveResult.ok) {
      setStorageError(
        'Unable to create your account because browser storage is unavailable or full. Please free some storage or adjust your browser settings and try again.',
      );
      return;
    }

    const sessionResult = setSession({
      userId: newUser.id,
      username: newUser.username,
      displayName: newUser.displayName,
      role: newUser.role,
    });

    if (!sessionResult.ok) {
      setStorageError(
        'Your account was created, but WriteSpace could not sign you in because browser storage is unavailable. Please use the login link below to try again.',
      );
      return;
    }

    setErrors({ ...EMPTY_ERRORS });
    navigate('/blogs', { replace: true });
  }

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50 px-4 py-12 sm:px-6">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="text-center">
            <span
              aria-hidden="true"
              className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M4.5 21a7.5 7.5 0 0 1 15 0M19 7v4m-2-2h4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Create your account
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Join WriteSpace to read and publish posts stored in this
              browser.
            </p>
          </div>

          <form
            className="mt-8 space-y-5"
            noValidate
            onSubmit={handleSubmit}
          >
            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="register-display-name"
              >
                Display name
              </label>
              <input
                aria-describedby={
                  errors.displayName
                    ? 'register-display-name-error'
                    : undefined
                }
                aria-invalid={Boolean(errors.displayName)}
                autoComplete="name"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="register-display-name"
                maxLength={UI_LIMITS.DISPLAY_NAME_MAX_LENGTH}
                name="displayName"
                onChange={(event) => {
                  setDisplayName(event.target.value);
                  clearFieldError('displayName');
                }}
                placeholder="Enter your display name"
                required
                type="text"
                value={displayName}
              />
              {errors.displayName ? (
                <p
                  className="mt-2 text-sm font-medium text-red-700"
                  id="register-display-name-error"
                >
                  {errors.displayName}
                </p>
              ) : null}
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="register-username"
              >
                Username
              </label>
              <input
                aria-describedby={
                  errors.username
                    ? 'register-username-error'
                    : 'register-username-help'
                }
                aria-invalid={Boolean(errors.username)}
                autoCapitalize="none"
                autoComplete="username"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="register-username"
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
                  id="register-username-error"
                >
                  {errors.username}
                </p>
              ) : (
                <p
                  className="mt-2 text-xs leading-5 text-slate-500"
                  id="register-username-help"
                >
                  Use 3–32 letters, numbers, underscores, or hyphens.
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="register-password"
              >
                Password
              </label>
              <input
                aria-describedby={
                  errors.password
                    ? 'register-password-error'
                    : 'register-password-help'
                }
                aria-invalid={Boolean(errors.password)}
                autoComplete="new-password"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="register-password"
                name="password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearFieldError('password');

                  if (confirmPassword) {
                    clearFieldError('confirmPassword');
                  }
                }}
                placeholder="Create a password"
                required
                type="password"
                value={password}
              />
              {errors.password ? (
                <p
                  className="mt-2 text-sm font-medium text-red-700"
                  id="register-password-error"
                >
                  {errors.password}
                </p>
              ) : (
                <p
                  className="mt-2 text-xs leading-5 text-slate-500"
                  id="register-password-help"
                >
                  Use at least {UI_LIMITS.PASSWORD_MIN_LENGTH}{' '}
                  characters.
                </p>
              )}
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="register-confirm-password"
              >
                Confirm password
              </label>
              <input
                aria-describedby={
                  errors.confirmPassword
                    ? 'register-confirm-password-error'
                    : undefined
                }
                aria-invalid={Boolean(errors.confirmPassword)}
                autoComplete="new-password"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="register-confirm-password"
                name="confirmPassword"
                onChange={(event) => {
                  setConfirmPassword(event.target.value);
                  clearFieldError('confirmPassword');
                }}
                placeholder="Enter your password again"
                required
                type="password"
                value={confirmPassword}
              />
              {errors.confirmPassword ? (
                <p
                  className="mt-2 text-sm font-medium text-red-700"
                  id="register-confirm-password-error"
                >
                  {errors.confirmPassword}
                </p>
              ) : null}
            </div>

            {storageError ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700"
                role="alert"
              >
                {storageError}
              </p>
            ) : null}

            <button
              className="inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              type="submit"
            >
              Create account
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Already have an account?{' '}
            <Link
              className="rounded-sm font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              to="/login"
            >
              Sign in
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-xs leading-5 text-slate-500">
          This is a local demonstration. Credentials are stored in
          plain text in this browser and should not be reused elsewhere.
        </p>
      </div>
    </main>
  );
}