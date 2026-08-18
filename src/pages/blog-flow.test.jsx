import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { getSession, setSession } from '../utils/auth';
import { getPosts, savePosts } from '../utils/storage';
import Home from './Home';
import ReadBlog from './ReadBlog';
import WriteBlog from './WriteBlog';

const userSession = {
  userId: 'user-1',
  username: 'jane_demo',
  displayName: 'Jane Demo',
  role: 'user',
};

const otherUserSession = {
  userId: 'user-2',
  username: 'other_writer',
  displayName: 'Other Writer',
  role: 'user',
};

const adminSession = {
  userId: 'admin',
  username: 'admin',
  displayName: 'Admin',
  role: 'admin',
};

function createPost({
  authorId = userSession.userId,
  authorName = userSession.displayName,
  content = 'This post is stored entirely in this browser.',
  createdAt = '2026-08-18T10:30:00.000Z',
  id = 'post-1',
  title = 'A local post',
} = {}) {
  return {
    id,
    title,
    content,
    createdAt,
    authorId,
    authorName,
  };
}

function authenticateSession(session = userSession) {
  expect(setSession(session)).toEqual({
    ok: true,
    error: null,
  });
}

function renderBlogRoutes(initialPath = '/blogs') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          element={
            <ProtectedRoute>
              <Home />
            </ProtectedRoute>
          }
          path="/blogs"
        />
        <Route
          element={
            <ProtectedRoute>
              <ReadBlog />
            </ProtectedRoute>
          }
          path="/blog/:id"
        />
        <Route
          element={
            <ProtectedRoute>
              <WriteBlog />
            </ProtectedRoute>
          }
          path="/write"
        />
        <Route
          element={
            <ProtectedRoute>
              <WriteBlog />
            </ProtectedRoute>
          }
          path="/edit/:id"
        />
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

describe('Blog listing and reading flow', () => {
  it('lists posts newest first and shows edit actions only for posts owned by the current user', async () => {
    const posts = [
      createPost({
        id: 'oldest-post',
        title: 'Oldest post',
        createdAt: '2026-08-15T10:00:00.000Z',
      }),
      createPost({
        authorId: otherUserSession.userId,
        authorName: otherUserSession.displayName,
        id: 'newest-post',
        title: 'Newest post',
        createdAt: '2026-08-18T10:00:00.000Z',
      }),
      createPost({
        id: 'middle-post',
        title: 'Middle post',
        createdAt: '2026-08-17T10:00:00.000Z',
      }),
    ];

    expect(savePosts(posts)).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();

    renderBlogRoutes();

    await screen.findByRole('heading', { name: 'Newest post' });

    const postHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);

    expect(postHeadings).toEqual([
      'Newest post',
      'Middle post',
      'Oldest post',
    ]);
    expect(
      screen.getByRole('link', { name: 'Edit Middle post' }),
    ).toHaveAttribute('href', '/edit/middle-post');
    expect(
      screen.getByRole('link', { name: 'Edit Oldest post' }),
    ).toHaveAttribute('href', '/edit/oldest-post');
    expect(
      screen.queryByRole('link', { name: 'Edit Newest post' }),
    ).not.toBeInTheDocument();
  });

  it('allows an Admin to edit every post from the blog listing', async () => {
    const posts = [
      createPost({
        id: 'user-post',
        title: 'User-authored post',
      }),
      createPost({
        authorId: otherUserSession.userId,
        authorName: otherUserSession.displayName,
        id: 'other-post',
        title: 'Another author post',
        createdAt: '2026-08-19T10:00:00.000Z',
      }),
    ];

    expect(savePosts(posts)).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession(adminSession);

    renderBlogRoutes();

    await screen.findByRole('heading', {
      name: 'Another author post',
    });

    expect(
      screen.getByRole('link', {
        name: 'Edit User-authored post',
      }),
    ).toHaveAttribute('href', '/edit/user-post');
    expect(
      screen.getByRole('link', {
        name: 'Edit Another author post',
      }),
    ).toHaveAttribute('href', '/edit/other-post');
  });

  it('opens a stored post and renders its complete plain-text content', async () => {
    const post = createPost({
      id: 'readable-post',
      title: 'A readable local article',
      content: 'First paragraph.\n\nSecond paragraph stays plain text.',
    });

    expect(savePosts([post])).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();

    renderBlogRoutes('/blog/readable-post');

    expect(
      await screen.findByRole('heading', {
        name: 'A readable local article',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'First paragraph.\n\nSecond paragraph stays plain text.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(userSession.displayName)).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to blogs' }),
    ).toHaveAttribute('href', '/blogs');
  });

  it('shows a not-found state when the requested post does not exist', async () => {
    authenticateSession();

    renderBlogRoutes('/blog/missing-post');

    expect(
      await screen.findByRole('heading', {
        name: 'Post not found',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This post may have been deleted, or the link may be incorrect.',
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to blogs' }),
    ).toHaveAttribute('href', '/blogs');
  });
});

describe('Post creation and editing flow', () => {
  it('shows required-field validation and persists a valid new post before opening it', async () => {
    const user = userEvent.setup();
    const randomUUIDSpy = vi
      .spyOn(window.crypto, 'randomUUID')
      .mockReturnValue('created-post-id');

    authenticateSession();
    renderBlogRoutes('/write');

    await screen.findByRole('heading', {
      name: 'Write a new post',
    });

    await user.click(
      screen.getByRole('button', { name: 'Publish post' }),
    );

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Content is required.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByLabelText('Content')).toHaveAttribute(
      'aria-invalid',
      'true',
    );

    await user.type(
      screen.getByLabelText('Title'),
      '  A newly published post  ',
    );
    await user.type(
      screen.getByLabelText('Content'),
      'New post content with a preserved line break.\nSecond line.',
    );
    await user.click(
      screen.getByRole('button', { name: 'Publish post' }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'A newly published post',
      }),
    ).toBeInTheDocument();

    const storedPosts = getPosts();
    expect(storedPosts).toHaveLength(1);
    expect(storedPosts[0]).toEqual({
      id: 'created-post-id',
      title: 'A newly published post',
      content:
        'New post content with a preserved line break.\nSecond line.',
      createdAt: expect.any(String),
      authorId: userSession.userId,
      authorName: userSession.displayName,
    });
    expect(
      Number.isFinite(Date.parse(storedPosts[0].createdAt)),
    ).toBe(true);
    expect(randomUUIDSpy).toHaveBeenCalledTimes(1);
  });

  it('validates an edit and persists only title and content changes', async () => {
    const user = userEvent.setup();
    const originalPost = createPost({
      id: 'editable-post',
      title: 'Original title',
      content: 'Original content.',
      createdAt: '2026-08-16T09:15:00.000Z',
    });

    expect(savePosts([originalPost])).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();
    renderBlogRoutes('/edit/editable-post');

    const titleInput = await screen.findByLabelText('Title');
    const contentInput = screen.getByLabelText('Content');

    expect(titleInput).toHaveValue('Original title');
    expect(contentInput).toHaveValue('Original content.');

    await user.clear(titleInput);
    await user.clear(contentInput);
    await user.click(
      screen.getByRole('button', { name: 'Save changes' }),
    );

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(
      screen.getByText('Content is required.'),
    ).toBeInTheDocument();
    expect(getPosts()).toEqual([originalPost]);

    await user.type(titleInput, 'Updated local title');
    await user.type(
      contentInput,
      'Updated content that remains plain text.',
    );
    await user.click(
      screen.getByRole('button', { name: 'Save changes' }),
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Updated local title',
      }),
    ).toBeInTheDocument();
    expect(getPosts()).toEqual([
      {
        ...originalPost,
        title: 'Updated local title',
        content: 'Updated content that remains plain text.',
      },
    ]);
  });

  it('redirects a non-owner away from an unauthorized edit without changing the post', async () => {
    const protectedPost = createPost({
      authorId: otherUserSession.userId,
      authorName: otherUserSession.displayName,
      id: 'protected-post',
      title: 'Another writer post',
    });

    expect(savePosts([protectedPost])).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();
    renderBlogRoutes('/edit/protected-post');

    expect(
      await screen.findByRole('heading', { name: 'Blogs' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', {
        name: 'Edit your post',
      }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Save changes' }),
    ).not.toBeInTheDocument();
    expect(getPosts()).toEqual([protectedPost]);
  });

  it('shows a not-found state when an edit target no longer exists', async () => {
    authenticateSession();
    renderBlogRoutes('/edit/missing-post');

    expect(
      await screen.findByRole('heading', {
        name: 'Post not found',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This post may have been deleted, or the edit link may be incorrect.',
      ),
    ).toBeInTheDocument();
    expect(getPosts()).toEqual([]);
  });
});

describe('Post deletion flow', () => {
  it('deletes an owned post after confirmation and returns to the blog list', async () => {
    const user = userEvent.setup();
    const post = createPost({
      id: 'deletable-post',
      title: 'Post to delete',
    });
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(true);

    expect(savePosts([post])).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();
    renderBlogRoutes('/blog/deletable-post');

    const articleHeading = await screen.findByRole('heading', {
      name: 'Post to delete',
    });
    const article = articleHeading.closest('article');

    expect(article).not.toBeNull();

    await user.click(
      within(article).getByRole('button', { name: 'Delete' }),
    );

    expect(confirmSpy).toHaveBeenCalledWith(
      'Delete "Post to delete"? This action cannot be undone.',
    );
    expect(
      await screen.findByRole('heading', { name: 'Blogs' }),
    ).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'No posts yet' }),
    ).toBeInTheDocument();
    expect(getPosts()).toEqual([]);
  });

  it('keeps the post open and stored when deletion is canceled', async () => {
    const user = userEvent.setup();
    const post = createPost({
      id: 'retained-post',
      title: 'Post to retain',
      content: 'This content must remain after cancellation.',
    });
    const confirmSpy = vi
      .spyOn(window, 'confirm')
      .mockReturnValue(false);

    expect(savePosts([post])).toEqual({
      ok: true,
      error: null,
    });
    authenticateSession();
    renderBlogRoutes('/blog/retained-post');

    const articleHeading = await screen.findByRole('heading', {
      name: 'Post to retain',
    });
    const article = articleHeading.closest('article');

    expect(article).not.toBeNull();

    await user.click(
      within(article).getByRole('button', { name: 'Delete' }),
    );

    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('heading', { name: 'Post to retain' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'This content must remain after cancellation.',
      ),
    ).toBeInTheDocument();
    expect(getPosts()).toEqual([post]);
    expect(getSession()).toEqual(userSession);
  });
});