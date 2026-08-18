import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { setSession } from '../utils/auth';
import { ROLES } from '../utils/constants';
import {
  getPosts,
  getUsers,
  savePosts,
  saveUsers,
} from '../utils/storage';
import AdminDashboard from './AdminDashboard';
import UserManagement from './UserManagement';

const adminSession = {
  userId: 'admin',
  username: 'admin',
  displayName: 'Admin',
  role: ROLES.ADMIN,
};

const storedAdmin = {
  id: 'stored-admin',
  displayName: 'Local Administrator',
  username: 'local_admin',
  password: 'admin-password',
  role: ROLES.ADMIN,
  createdAt: '2026-08-17T09:00:00.000Z',
};

const storedUser = {
  id: 'stored-user',
  displayName: 'Local Writer',
  username: 'local_writer',
  password: 'user-password',
  role: ROLES.USER,
  createdAt: '2026-08-18T09:00:00.000Z',
};

function createPost({
  authorId = storedUser.id,
  authorName = storedUser.displayName,
  createdAt = '2026-08-18T10:00:00.000Z',
  id = 'post-1',
  title = 'A local post',
} = {}) {
  return {
    id,
    title,
    content: `${title} content stored entirely in this browser.`,
    createdAt,
    authorId,
    authorName,
  };
}

function authenticateAdmin(session = adminSession) {
  expect(setSession(session)).toEqual({
    ok: true,
    error: null,
  });
}

function renderAdminRoutes(initialPath = '/admin') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
          path="/admin"
        />
        <Route
          element={
            <ProtectedRoute adminOnly>
              <UserManagement />
            </ProtectedRoute>
          }
          path="/users"
        />
        <Route element={<h1>Blog list</h1>} path="/blogs" />
        <Route element={<h1>Post reader</h1>} path="/blog/:id" />
        <Route element={<h1>Post editor</h1>} path="/edit/:id" />
        <Route element={<h1>Post writer</h1>} path="/write" />
        <Route element={<h1>Login destination</h1>} path="/login" />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('Admin dashboard flow', () => {
  it('shows aggregate counts and controls for the five newest posts', async () => {
    const posts = [
      createPost({
        id: 'post-1',
        title: 'Oldest excluded post',
        createdAt: '2026-08-13T10:00:00.000Z',
      }),
      createPost({
        id: 'post-2',
        title: 'Fifth newest post',
        createdAt: '2026-08-14T10:00:00.000Z',
      }),
      createPost({
        id: 'post-3',
        title: 'Fourth newest post',
        createdAt: '2026-08-15T10:00:00.000Z',
      }),
      createPost({
        id: 'post-4',
        title: 'Third newest post',
        createdAt: '2026-08-16T10:00:00.000Z',
      }),
      createPost({
        id: 'post-5',
        title: 'Second newest post',
        createdAt: '2026-08-17T10:00:00.000Z',
      }),
      createPost({
        id: 'post-6',
        title: 'Newest post',
        createdAt: '2026-08-18T10:00:00.000Z',
      }),
    ];

    expect(saveUsers([storedAdmin, storedUser])).toEqual({
      ok: true,
      error: null,
    });
    expect(savePosts(posts)).toEqual({
      ok: true,
      error: null,
    });
    authenticateAdmin();

    renderAdminRoutes();

    expect(
      await screen.findByRole('heading', { name: 'Recent posts' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', { name: 'Total Posts: 6' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', { name: 'Total Users: 3' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', { name: 'Total Admins: 2' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('article', {
        name: 'Total User Accounts: 1',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('link', { name: 'Newest post' }),
    ).toHaveAttribute('href', '/blog/post-6');
    expect(
      screen.getByRole('link', { name: 'Edit Newest post' }),
    ).toHaveAttribute('href', '/edit/post-6');
    expect(
      screen.getByRole('button', { name: 'Delete Newest post' }),
    ).toBeEnabled();
    expect(
      screen.getByRole('link', { name: 'Fifth newest post' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', {
        name: 'Oldest excluded post',
      }),
    ).not.toBeInTheDocument();
  });

  it('preserves a post and reports an error when dashboard deletion cannot be saved', async () => {
    const user = userEvent.setup();
    const post = createPost({
      id: 'retained-post',
      title: 'Post retained after failure',
    });
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(true);

    expect(savePosts([post])).toEqual({
      ok: true,
      error: null,
    });
    authenticateAdmin();
    renderAdminRoutes();

    const postLink = await screen.findByRole('link', {
      name: 'Post retained after failure',
    });
    const postRow = postLink.closest('li');

    expect(postRow).not.toBeNull();

    vi.spyOn(
      Object.getPrototypeOf(localStorage),
      'setItem',
    ).mockImplementation(() => {
      throw new Error('Storage access denied');
    });

    await user.click(
      within(postRow).getByRole('button', {
        name: 'Delete Post retained after failure',
      }),
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Delete "Post retained after failure"? This action cannot be undone.',
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to delete this post because browser storage is unavailable or full.',
    );
    expect(getPosts()).toEqual([post]);
    expect(
      screen.getByRole('link', {
        name: 'Post retained after failure',
      }),
    ).toBeInTheDocument();
  });
});

describe('Admin account management flow', () => {
  it('shows validation feedback and creates an account with the selected Admin role', async () => {
    const user = userEvent.setup();
    const randomUUIDSpy = vi
      .spyOn(window.crypto, 'randomUUID')
      .mockReturnValue('new-admin-id');

    authenticateAdmin();
    renderAdminRoutes('/users');

    await screen.findByRole('heading', {
      name: 'Create a local account',
    });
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

    await user.type(
      screen.getByLabelText('Display name'),
      'New Administrator',
    );
    await user.type(
      screen.getByLabelText('Username'),
      'new_administrator',
    );
    await user.type(
      screen.getByLabelText('Password'),
      'temporary-password',
    );
    await user.selectOptions(
      screen.getByLabelText('Role'),
      ROLES.ADMIN,
    );
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      'New Administrator was added successfully.',
    );

    const users = getUsers();

    expect(users).toHaveLength(1);
    expect(users[0]).toEqual({
      id: 'new-admin-id',
      displayName: 'New Administrator',
      username: 'new_administrator',
      password: 'temporary-password',
      role: ROLES.ADMIN,
      createdAt: expect.any(String),
    });
    expect(Number.isFinite(Date.parse(users[0].createdAt))).toBe(true);
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1);

    const accountCell = screen
      .getByText('New Administrator')
      .closest('td');

    expect(accountCell).not.toBeNull();
    expect(
      screen.getByRole('button', {
        name: 'Delete New Administrator',
      }),
    ).toBeEnabled();
  });

  it('prevents deletion of the default Admin and currently signed-in account', async () => {
    expect(saveUsers([storedAdmin, storedUser])).toEqual({
      ok: true,
      error: null,
    });
    authenticateAdmin({
      userId: storedAdmin.id,
      username: storedAdmin.username,
      displayName: storedAdmin.displayName,
      role: storedAdmin.role,
    });

    renderAdminRoutes('/users');

    expect(
      await screen.findByRole('button', {
        name: 'Delete Local Administrator',
      }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Delete Admin' }),
    ).toBeDisabled();
    expect(
      screen.getByText(
        'The default Admin account cannot be deleted.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'You cannot delete your currently signed-in account.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Delete Local Writer' }),
    ).toBeEnabled();
    expect(getUsers()).toEqual([storedAdmin, storedUser]);
  });

  it('deletes a selected account after confirmation', async () => {
    const user = userEvent.setup();
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(true);

    expect(saveUsers([storedUser, storedAdmin])).toEqual({
      ok: true,
      error: null,
    });
    authenticateAdmin();
    renderAdminRoutes('/users');

    const deleteButton = await screen.findByRole('button', {
      name: 'Delete Local Writer',
    });

    await user.click(deleteButton);

    expect(confirmSpy).toHaveBeenCalledWith(
      'Delete Local Writer? This action cannot be undone.',
    );
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Local Writer was deleted successfully.',
    );
    expect(getUsers()).toEqual([storedAdmin]);
    expect(
      screen.queryByRole('button', {
        name: 'Delete Local Writer',
      }),
    ).not.toBeInTheDocument();
  });

  it('keeps form values and reports an error when account creation cannot be saved', async () => {
    const user = userEvent.setup();
    const randomUUIDSpy = vi
      .spyOn(window.crypto, 'randomUUID')
      .mockReturnValue('unsaved-user-id');

    authenticateAdmin();
    renderAdminRoutes('/users');

    await screen.findByRole('heading', {
      name: 'Create a local account',
    });

    vi.spyOn(
      Object.getPrototypeOf(localStorage),
      'setItem',
    ).mockImplementation(() => {
      throw new Error('Storage access denied');
    });

    await user.type(
      screen.getByLabelText('Display name'),
      'Unsaved Writer',
    );
    await user.type(
      screen.getByLabelText('Username'),
      'unsaved_writer',
    );
    await user.type(
      screen.getByLabelText('Password'),
      'temporary-password',
    );
    await user.click(
      screen.getByRole('button', { name: 'Create account' }),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to create this account because browser storage is unavailable or full.',
    );
    expect(screen.getByLabelText('Display name')).toHaveValue(
      'Unsaved Writer',
    );
    expect(screen.getByLabelText('Username')).toHaveValue(
      'unsaved_writer',
    );
    expect(screen.getByLabelText('Password')).toHaveValue(
      'temporary-password',
    );
    expect(getUsers()).toEqual([]);
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1);
  });
});