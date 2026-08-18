import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import LandingPage from './LandingPage';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import { getSession, setSession } from '../utils/auth';
import { savePosts, getUsers, saveUsers } from '../utils/storage';

const storedUser = {
  id: 'user-1',
  displayName: 'Jane Demo',
  username: 'jane_demo',
  password: 'fake-password',
  role: 'user',
  createdAt: '2026-08-18T09:00:00.000Z',
};

function createPost(id, title, createdAt) {
  return {
    id,
    title,
    content: `${title} content stored entirely in this browser.`,
    createdAt,
    authorId: storedUser.id,
    authorName: storedUser.displayName,
  };
}

function renderAuthRoutes(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route element={<LandingPage />} path="/" />
        <Route element={<LoginPage />} path="/login" />
        <Route element={<RegisterPage />} path="/register" />
        <Route
          element={
            <ProtectedRoute>
              <h1>Blog list</h1>
            </ProtectedRoute>
          }
          path="/blogs"
        />
        <Route
          element={
            <ProtectedRoute>
              <h1>Post reader</h1>
            </ProtectedRoute>
          }
          path="/blog/:id"
        />
        <Route
          element={
            <ProtectedRoute adminOnly>
              <h1>Admin dashboard</h1>
            </ProtectedRoute>
          }
          path="/admin"
        />
      </Routes>
    </MemoryRouter>,
  );
}

async function completeRegistrationForm(
  user,
  {
    confirmPassword = 'local-password',
    displayName = 'New Writer',
    password = 'local-password',
    username = 'new_writer',
  } = {},
) {
  await user.type(
    screen.getByLabelText('Display name'),
    displayName,
  );
  await user.type(screen.getByLabelText('Username'), username);
  await user.type(screen.getByLabelText('Password'), password);
  await user.type(
    screen.getByLabelText('Confirm password'),
    confirmPassword,
  );
}

describe('Public discovery flow', () => {
  it('shows an empty state when no local posts exist', () => {
    renderAuthRoutes();

    expect(
      screen.getByRole('heading', { name: 'Latest posts' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'No posts yet' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Create an account' }),
    ).toHaveAttribute('href', '/register');
  });

  it('shows only the three newest local post previews', () => {
    const posts = [
      createPost(
        'post-1',
        'Oldest article',
        '2026-08-14T10:00:00.000Z',
      ),
      createPost(
        'post-2',
        'Third newest article',
        '2026-08-15T10:00:00.000Z',
      ),
      createPost(
        'post-3',
        'Second newest article',
        '2026-08-16T10:00:00.000Z',
      ),
      createPost(
        'post-4',
        'Newest article',
        '2026-08-17T10:00:00.000Z',
      ),
    ];

    expect(savePosts(posts)).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes();

    expect(
      screen.getByRole('heading', { name: 'Newest article' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Second newest article',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        name: 'Third newest article',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Oldest article',
      }),
    ).not.toBeInTheDocument();
  });

  it('redirects a guest who selects a preview to login', async () => {
    const user = userEvent.setup();
    const post = createPost(
      'post-1',
      'Protected local article',
      '2026-08-18T10:00:00.000Z',
    );

    expect(savePosts([post])).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes();

    await user.click(
      screen.getByRole('link', {
        name: 'Read Protected local article',
      }),
    );

    expect(
      screen.getByRole('heading', { name: 'Welcome back' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Post reader' }),
    ).not.toBeInTheDocument();
  });
});

describe('Login flow', () => {
  it('authenticates the default Admin and redirects to the Admin dashboard', async () => {
    const user = userEvent.setup();

    renderAuthRoutes('/login');

    await user.type(screen.getByLabelText('Username'), 'ADMIN');
    await user.type(screen.getByLabelText('Password'), 'admin');
    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Admin dashboard' }),
    ).toBeInTheDocument();
    expect(getSession()).toEqual({
      userId: 'admin',
      username: 'admin',
      displayName: 'Admin',
      role: 'admin',
    });
  });

  it('authenticates a stored user and redirects to the blog list', async () => {
    const user = userEvent.setup();

    expect(saveUsers([storedUser])).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes('/login');

    await user.type(
      screen.getByLabelText('Username'),
      ' JANE_DEMO ',
    );
    await user.type(
      screen.getByLabelText('Password'),
      storedUser.password,
    );
    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Blog list' }),
    ).toBeInTheDocument();
    expect(getSession()).toEqual({
      userId: storedUser.id,
      username: storedUser.username,
      displayName: storedUser.displayName,
      role: storedUser.role,
    });
  });

  it('shows generic feedback and remains on login for invalid credentials', async () => {
    const user = userEvent.setup();

    expect(saveUsers([storedUser])).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes('/login');

    await user.type(
      screen.getByLabelText('Username'),
      storedUser.username,
    );
    await user.type(
      screen.getByLabelText('Password'),
      'wrong-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Sign in' }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Invalid username or password.',
    );
    expect(
      screen.getByRole('heading', { name: 'Welcome back' }),
    ).toBeInTheDocument();
    expect(getSession()).toBeNull();
  });

  it('redirects an already authenticated user away from login', () => {
    expect(
      setSession({
        userId: storedUser.id,
        username: storedUser.username,
        displayName: storedUser.displayName,
        role: storedUser.role,
      }),
    ).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes('/login');

    expect(
      screen.getByRole('heading', { name: 'Blog list' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Welcome back' }),
    ).not.toBeInTheDocument();
  });
});

describe('Registration flow', () => {
  it('shows required-field and password-confirmation validation feedback', async () => {
    const user = userEvent.setup();

    renderAuthRoutes('/register');

    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(
      screen.getByText('Display name is required.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Username is required.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Password is required.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Please confirm your password.'),
    ).toBeInTheDocument();

    await completeRegistrationForm(user, {
      confirmPassword: 'different-password',
      password: 'local-password',
    });
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(
      screen.getByText('Passwords do not match.'),
    ).toBeInTheDocument();
    expect(getUsers()).toEqual([]);
    expect(getSession()).toBeNull();
  });

  it('rejects the reserved Admin username and stored usernames case-insensitively', async () => {
    const user = userEvent.setup();

    expect(saveUsers([storedUser])).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes('/register');

    await completeRegistrationForm(user, {
      username: 'ADMIN',
    });
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(
      screen.getByText('That username is already in use.'),
    ).toBeInTheDocument();

    const usernameInput = screen.getByLabelText('Username');
    await user.clear(usernameInput);
    await user.type(usernameInput, 'JANE_DEMO');
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(
      screen.getByText('That username is already in use.'),
    ).toBeInTheDocument();
    expect(getUsers()).toEqual([storedUser]);
    expect(getSession()).toBeNull();
  });

  it('persists a valid account and session before redirecting to blogs', async () => {
    const user = userEvent.setup();
    const randomUUIDSpy = vi
      .spyOn(window.crypto, 'randomUUID')
      .mockReturnValue('new-user-id');

    renderAuthRoutes('/register');

    await completeRegistrationForm(user);
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Blog list' }),
    ).toBeInTheDocument();

    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0]).toEqual({
      id: 'new-user-id',
      displayName: 'New Writer',
      username: 'new_writer',
      password: 'local-password',
      role: 'user',
      createdAt: expect.any(String),
    });
    expect(Number.isFinite(Date.parse(users[0].createdAt))).toBe(true);
    expect(getSession()).toEqual({
      userId: 'new-user-id',
      username: 'new_writer',
      displayName: 'New Writer',
      role: 'user',
    });
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1);
  });

  it('redirects an already authenticated Admin away from registration', () => {
    expect(
      setSession({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      }),
    ).toEqual({
      ok: true,
      error: null,
    });

    renderAuthRoutes('/register');

    expect(
      screen.getByRole('heading', { name: 'Admin dashboard' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Create your account',
      }),
    ).not.toBeInTheDocument();
  });
});