import { useState } from 'react';
import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';
import {
  authenticate,
  getSession,
  setSession,
} from '../utils/auth';
import { ROLES } from '../utils/constants';

const INVALID_CREDENTIALS_MESSAGE =
  'Invalid username or password.';

export default function LoginPage() {
  const navigate = useNavigate();
  const session = getSession();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [storageError, setStorageError] = useState('');

  if (session) {
    return (
      <Navigate
        replace
        to={session.role === ROLES.ADMIN ? '/admin' : '/blogs'}
      />
    );
  }

  function clearErrors() {
    setLoginError('');
    setStorageError('');
  }

  function handleSubmit(event) {
    event.preventDefault();
    clearErrors();

    const authenticatedSession = authenticate(username, password);

    if (!authenticatedSession) {
      setLoginError(INVALID_CREDENTIALS_MESSAGE);
      return;
    }

    const result = setSession(authenticatedSession);

    if (!result.ok) {
      setStorageError(
        'Unable to sign in because browser storage is unavailable. Please free some storage or adjust your browser settings and try again.',
      );
      return;
    }

    navigate(
      authenticatedSession.role === ROLES.ADMIN
        ? '/admin'
        : '/blogs',
      { replace: true },
    );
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
                  d="M8 10V7a4 4 0 1 1 8 0v3m-9 0h10a2 2 0 0 1 2 2v7H5v-7a2 2 0 0 1 2-2Z"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M12 14v2"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="1.8"
                />
              </svg>
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in to read, write, and manage local posts.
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
                htmlFor="login-username"
              >
                Username
              </label>
              <input
                aria-describedby={
                  loginError ? 'login-credentials-error' : undefined
                }
                aria-invalid={Boolean(loginError)}
                autoComplete="username"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="login-username"
                name="username"
                onChange={(event) => {
                  setUsername(event.target.value);
                  clearErrors();
                }}
                placeholder="Enter your username"
                type="text"
                value={username}
              />
            </div>

            <div>
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="login-password"
              >
                Password
              </label>
              <input
                aria-describedby={
                  loginError ? 'login-credentials-error' : undefined
                }
                aria-invalid={Boolean(loginError)}
                autoComplete="current-password"
                className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
                id="login-password"
                name="password"
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearErrors();
                }}
                placeholder="Enter your password"
                type="password"
                value={password}
              />
            </div>

            {loginError ? (
              <p
                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                id="login-credentials-error"
                role="alert"
              >
                {loginError}
              </p>
            ) : null}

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
              Sign in
            </button>
          </form>

          <div className="mt-6 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <p className="font-semibold text-slate-700">
              Demo Admin account
            </p>
            <p className="mt-1">
              Username: <span className="font-mono">admin</span>
              {' · '}
              Password: <span className="font-mono">admin</span>
            </p>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to WriteSpace?{' '}
            <Link
              className="rounded-sm font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              to="/register"
            >
              Create an account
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