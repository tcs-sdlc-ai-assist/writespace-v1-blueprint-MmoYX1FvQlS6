import { render, screen } from '@testing-library/react';
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { setSession } from '../utils/auth';

const userSession = {
  userId: 'user-1',
  username: 'jane_demo',
  displayName: 'Jane Demo',
  role: 'user',
};

const adminSession = {
  userId: 'admin',
  username: 'admin',
  displayName: 'Admin',
  role: 'admin',
};

function ProtectedContent() {
  return <h1>Protected content</h1>;
}

function AdminContent() {
  return <h1>Admin content</h1>;
}

function LoginDestination() {
  const location = useLocation();
  const requestedPath = location.state?.from?.pathname;

  return (
    <main>
      <h1>Login</h1>
      {requestedPath ? <p>Requested route: {requestedPath}</p> : null}
    </main>
  );
}

function renderProtectedRoute({
  adminOnly = false,
  initialPath = '/protected',
} = {}) {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          element={
            <ProtectedRoute adminOnly={adminOnly}>
              {adminOnly ? <AdminContent /> : <ProtectedContent />}
            </ProtectedRoute>
          }
          path={initialPath}
        />
        <Route element={<LoginDestination />} path="/login" />
        <Route element={<h1>Blog list</h1>} path="/blogs" />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirects a guest to login and preserves the requested route', () => {
    renderProtectedRoute();

    expect(
      screen.getByRole('heading', { name: 'Login' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Requested route: /protected'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Protected content' }),
    ).not.toBeInTheDocument();
  });

  it('allows an authenticated User to access a standard protected route', () => {
    expect(setSession(userSession)).toEqual({
      ok: true,
      error: null,
    });

    renderProtectedRoute();

    expect(
      screen.getByRole('heading', { name: 'Protected content' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Login' }),
    ).not.toBeInTheDocument();
  });

  it('allows an authenticated Admin to access a standard protected route', () => {
    expect(setSession(adminSession)).toEqual({
      ok: true,
      error: null,
    });

    renderProtectedRoute();

    expect(
      screen.getByRole('heading', { name: 'Protected content' }),
    ).toBeInTheDocument();
  });

  it('redirects an authenticated User away from an Admin-only route', () => {
    expect(setSession(userSession)).toEqual({
      ok: true,
      error: null,
    });

    renderProtectedRoute({
      adminOnly: true,
      initialPath: '/admin',
    });

    expect(
      screen.getByRole('heading', { name: 'Blog list' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Admin content' }),
    ).not.toBeInTheDocument();
  });

  it('allows an authenticated Admin to access an Admin-only route', () => {
    expect(setSession(adminSession)).toEqual({
      ok: true,
      error: null,
    });

    renderProtectedRoute({
      adminOnly: true,
      initialPath: '/admin',
    });

    expect(
      screen.getByRole('heading', { name: 'Admin content' }),
    ).toBeInTheDocument();
  });

  it('treats a malformed stored session as a guest', () => {
    localStorage.setItem(
      'writespace_session',
      JSON.stringify({
        ...userSession,
        role: 'editor',
      }),
    );

    renderProtectedRoute({
      adminOnly: true,
      initialPath: '/admin',
    });

    expect(
      screen.getByRole('heading', { name: 'Login' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Requested route: /admin'),
    ).toBeInTheDocument();
  });
});