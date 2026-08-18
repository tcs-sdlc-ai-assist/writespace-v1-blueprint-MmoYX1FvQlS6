import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { getAvatar } from '../components/Avatar';
import {
  canModifyPost,
  getSession,
} from '../utils/auth';
import {
  DATE_FORMAT_OPTIONS,
  DEFAULT_ADMIN,
  ROLES,
} from '../utils/constants';
import { getPosts, savePosts } from '../utils/storage';

function formatPostDate(createdAt) {
  const date = new Date(createdAt);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return new Intl.DateTimeFormat(
    'en-US',
    DATE_FORMAT_OPTIONS,
  ).format(date);
}

export default function ReadBlog() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const session = getSession();
  const mayModify = canModifyPost(session, post);

  useEffect(() => {
    const selectedPost = getPosts().find(
      (candidate) => candidate.id === id,
    );

    setPost(selectedPost ?? null);
    setIsLoaded(true);
  }, [id]);

  function handleDelete() {
    setDeleteError('');

    const currentSession = getSession();
    const currentPosts = getPosts();
    const currentPost = currentPosts.find(
      (candidate) => candidate.id === id,
    );

    if (!currentPost) {
      setPost(null);
      setIsLoaded(true);
      return;
    }

    if (!canModifyPost(currentSession, currentPost)) {
      navigate('/blogs', { replace: true });
      return;
    }

    const confirmed = window.confirm(
      `Delete "${currentPost.title}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    const saveResult = savePosts(
      currentPosts.filter(
        (candidate) => candidate.id !== currentPost.id,
      ),
    );

    if (!saveResult.ok) {
      setDeleteError(
        'Unable to delete this post because browser storage is unavailable or full. Please try again.',
      );
      return;
    }

    navigate('/blogs', { replace: true });
  }

  if (!isLoaded) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div
          aria-live="polite"
          className="mx-auto max-w-4xl px-4 py-16 text-center text-slate-600 sm:px-6 lg:px-8"
          role="status"
        >
          Loading post…
        </div>
      </main>
    );
  }

  if (!post) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <section className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <span
            aria-hidden="true"
            className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-slate-600"
          >
            <svg
              className="h-7 w-7"
              fill="none"
              viewBox="0 0 24 24"
            >
              <path
                d="M9.5 9a2.75 2.75 0 1 1 4.8 1.84c-1.18 1.18-2.3 1.58-2.3 3.16M12 18h.01"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900">
            Post not found
          </h1>
          <p className="mx-auto mt-3 max-w-md leading-7 text-slate-600">
            This post may have been deleted, or the link may be
            incorrect.
          </p>
          <Link
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
            to="/blogs"
          >
            Back to blogs
          </Link>
        </section>
      </main>
    );
  }

  const authorRole =
    post.authorId === DEFAULT_ADMIN.userId
      ? ROLES.ADMIN
      : ROLES.USER;

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <Link
          className="inline-flex items-center gap-2 rounded-md text-sm font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
          to="/blogs"
        >
          <span aria-hidden="true">←</span>
          Back to blogs
        </Link>

        <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <header className="border-b border-slate-200 px-5 py-7 sm:px-8 sm:py-9">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
              <div className="min-w-0">
                <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                  Article
                </p>
                <h1 className="mt-3 break-words text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {post.title}
                </h1>
              </div>

              {mayModify ? (
                <div className="flex shrink-0 flex-wrap gap-2">
                  <Link
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                    to={`/edit/${encodeURIComponent(post.id)}`}
                  >
                    <svg
                      aria-hidden="true"
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        d="M13.5 6.5 17.5 10.5M4 20l4.25-1 10.5-10.5a2.12 2.12 0 0 0-3-3L5.25 16 4 20Z"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.8"
                      />
                    </svg>
                    Edit
                  </Link>
                  <button
                    aria-describedby={
                      deleteError ? 'delete-post-error' : undefined
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                    onClick={handleDelete}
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
                </div>
              ) : null}
            </div>

            <div className="mt-7 flex items-center gap-3">
              {getAvatar(authorRole)}
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {post.authorName}
                </p>
                <time
                  className="text-sm text-slate-500"
                  dateTime={post.createdAt}
                >
                  Published {formatPostDate(post.createdAt)}
                </time>
              </div>
            </div>

            {deleteError ? (
              <p
                className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700"
                id="delete-post-error"
                role="alert"
              >
                {deleteError}
              </p>
            ) : null}
          </header>

          <div className="px-5 py-8 sm:px-8 sm:py-10">
            <p className="whitespace-pre-wrap break-words text-base leading-8 text-slate-700 sm:text-lg">
              {post.content}
            </p>
          </div>
        </div>
      </article>
    </main>
  );
}