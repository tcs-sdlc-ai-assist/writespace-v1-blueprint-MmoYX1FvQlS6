import { render, screen, within } from '@testing-library/react';
import App from './App';
import { setSession } from './utils/auth';
import { ROLES } from './utils/constants';

const userSession = {
  userId: 'user-1',
  username: 'jane_demo',
  displayName: 'Jane Demo',
  role: ROLES.USER,
};

const adminSession = {
  userId: 'admin',
  username: 'admin',
  displayName: 'Admin',
  role: ROLES.ADMIN,
};

function renderAppAt(path) {
  window.history.replaceState({}, '', path);
  return render(<App />);
}

function authenticate(session) {
  expect(setSession(session)).toEqual({
    ok: true,
    error: null,
  });
}

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState({}, '', '/');
});

describe('App routing', () => {
  it('renders the public landing route with the public navigation shell', () => {
    renderAppAt('/');

    expect(
      screen.getByRole('heading', {
        name: 'Make room for ideas worth sharing.',
      }),
    ).toBeInTheDocument();

    const navigation = screen.getByRole('navigation', {
      name: 'Primary navigation',
    });

    expect(
      within(navigation).getByRole('link', { name: 'Login' }),
    ).toHaveAttribute('href', '/login');
    expect(
      within(navigation).getByRole('link', {
        name: 'Get Started',
      }),
    ).toHaveAttribute('href', '/register');
    expect(
      within(navigation).queryByRole('button', { name: 'Logout' }),
    ).not.toBeInTheDocument();
  });

  it('redirects a guest from a protected route to login and selects the public shell', async () => {
    renderAppAt('/blog/private-post');

    expect(
      await screen.findByRole('heading', {
        name: 'Welcome back',
      }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/login');

    const navigation = screen.getByRole('navigation', {
      name: 'Primary navigation',
    });

    expect(
      within(navigation).getByRole('link', {
        name: 'Get Started',
      }),
    ).toHaveAttribute('href', '/register');
    expect(
      within(navigation).queryByRole('button', { name: 'Logout' }),
    ).not.toBeInTheDocument();
  });

  it('redirects an authenticated User away from login to the blog list and renders the authenticated shell', async () => {
    authenticate(userSession);
    renderAppAt('/login');

    expect(
      await screen.findByRole('heading', { name: 'Blogs' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/blogs');

    const navigation = screen.getByRole('navigation', {
      name: 'Primary navigation',
    });

    expect(
      within(navigation).getByRole('link', { name: 'Blogs' }),
    ).toHaveAttribute('href', '/blogs');
    expect(
      within(navigation).getByRole('link', { name: 'Write' }),
    ).toHaveAttribute('href', '/write');
    expect(
      within(navigation).getByRole('button', { name: 'Logout' }),
    ).toBeInTheDocument();
    expect(
      within(navigation).queryByRole('link', { name: 'Users' }),
    ).not.toBeInTheDocument();
  });

  it('redirects an authenticated Admin away from registration to the Admin dashboard', async () => {
    authenticate(adminSession);
    renderAppAt('/register');

    expect(
      await screen.findByRole('heading', { name: 'Overview' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/admin');

    const navigation = screen.getByRole('navigation', {
      name: 'Primary navigation',
    });

    expect(
      within(navigation).getByRole('link', {
        name: 'Dashboard',
      }),
    ).toHaveAttribute('href', '/admin');
    expect(
      within(navigation).getByRole('link', { name: 'Users' }),
    ).toHaveAttribute('href', '/users');
    expect(
      within(navigation).getByRole('button', { name: 'Logout' }),
    ).toBeInTheDocument();
  });

  it('redirects an authenticated User away from an Admin-only route', async () => {
    authenticate(userSession);
    renderAppAt('/admin');

    expect(
      await screen.findByRole('heading', { name: 'Blogs' }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/blogs');
    expect(
      screen.queryByRole('heading', { name: 'Overview' }),
    ).not.toBeInTheDocument();
  });

  it('allows an authenticated Admin to open user management', async () => {
    authenticate(adminSession);
    renderAppAt('/users');

    expect(
      await screen.findByRole('heading', {
        name: 'User management',
      }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/users');
    expect(
      screen.getByRole('heading', {
        name: 'Create a local account',
      }),
    ).toBeInTheDocument();
  });

  it('recovers from an unknown route by returning to the landing page', async () => {
    renderAppAt('/route-that-does-not-exist');

    expect(
      await screen.findByRole('heading', {
        name: 'Make room for ideas worth sharing.',
      }),
    ).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(
      screen.getByRole('link', { name: 'Get Started' }),
    ).toHaveAttribute('href', '/register');
  });
});