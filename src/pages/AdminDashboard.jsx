import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { StatCard } from '../components/StatCard';
import { canModifyPost, getSession } from '../utils/auth';
import {
  DATE_FORMAT_OPTIONS,
  DEFAULT_ADMIN,
  ROLES,
  UI_LIMITS,
} from '../utils/constants';
import {
  getPosts,
  getUsers,
  savePosts,
} from '../utils/storage';

function sortPostsNewestFirst(posts) {
  return posts.slice().sort(
    (firstPost, secondPost) =>
      Date.parse(secondPost.createdAt) -
      Date.parse(firstPost.createdAt),
  );
}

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

export default function AdminDashboard() {
  const navigate = useNavigate();
  const session = getSession();
  const [recentPosts, setRecentPosts] = useState([]);
  const [statistics, setStatistics] = useState({
    totalPosts: 0,
    totalUsers: 0,
    totalAdmins: 1,
    totalUserAccounts: 0,
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  useEffect(() => {
    const posts = getPosts();
    const users = getUsers();
    const storedAdminCount = users.filter(
      (user) => user.role === ROLES.ADMIN,
    ).length;
    const userAccountCount = users.filter(
      (user) => user.role === ROLES.USER,
    ).length;

    setStatistics({
      totalPosts: posts.length,
      totalUsers: users.length + 1,
      totalAdmins: storedAdminCount + 1,
      totalUserAccounts: userAccountCount,
    });
    setRecentPosts(
      sortPostsNewestFirst(posts).slice(
        0,
        UI_LIMITS.DASHBOARD_RECENT_POSTS,
      ),
    );
    setIsLoaded(true);
  }, []);

  function handleDelete(postId) {
    setDeleteError('');

    const currentSession = getSession();
    const currentPosts = getPosts();
    const selectedPost = currentPosts.find(
      (post) => post.id === postId,
    );

    if (!selectedPost) {
      const sortedPosts = sortPostsNewestFirst(currentPosts);

      setRecentPosts(
        sortedPosts.slice(0, UI_LIMITS.DASHBOARD_RECENT_POSTS),
      );
      setStatistics((currentStatistics) => ({
        ...currentStatistics,
        totalPosts: currentPosts.length,
      }));
      setDeleteError(
        'This post could not be found. It may already have been deleted.',
      );
      return;
    }

    if (!canModifyPost(currentSession, selectedPost)) {
      navigate('/blogs', { replace: true });
      return;
    }

    const confirmed = window.confirm(
      `Delete "${selectedPost.title}"? This action cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    const nextPosts = currentPosts.filter(
      (post) => post.id !== selectedPost.id,
    );
    const saveResult = savePosts(nextPosts);

    if (!saveResult.ok) {
      setDeleteError(
        'Unable to delete this post because browser storage is unavailable or full. Please try again.',
      );
      return;
    }

    setRecentPosts(
      sortPostsNewestFirst(nextPosts).slice(
        0,
        UI_LIMITS.DASHBOARD_RECENT_POSTS,
      ),
    );
    setStatistics((currentStatistics) => ({
      ...currentStatistics,
      totalPosts: nextPosts.length,
    }));
  }

  if (!isLoaded) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div
          aria-live="polite"
          className="mx-auto max-w-7xl px-4 py-16 text-center text-slate-600 sm:px-6 lg:px-8"
          role="status"
        >
          Loading dashboard…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 px-6 py-10 text-white shadow-xl sm:px-10 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-indigo-400/20 blur-3xl"
          />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-200">
                Admin overview
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back,{' '}
                {session?.displayName ?? DEFAULT_ADMIN.displayName}
              </h1>
              <p className="mt-4 max-w-xl leading-7 text-slate-200">
                Review local activity, manage recent posts, and keep
                your WriteSpace accounts organized.
              </p>
            </div>

            <div
              aria-label="Quick actions"
              className="flex flex-col gap-3 sm:flex-row"
            >
              <Link
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                to="/write"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M12 5v14M5 12h14"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                  />
                </svg>
                Write a post
              </Link>
              <Link
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                to="/users"
              >
                <svg
                  aria-hidden="true"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-1a3 3 0 1 0 0-6M2.5 21a6.5 6.5 0 0 1 13 0m1-6a5.5 5.5 0 0 1 5 5.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
                Manage users
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="statistics-heading"
          className="mt-8"
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                Local activity
              </p>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
                id="statistics-heading"
              >
                Overview
              </h2>
            </div>
            <Link
              className="hidden rounded-md text-sm font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 sm:inline-flex"
              to="/blogs"
            >
              Browse all posts
              <span aria-hidden="true" className="ml-2">
                →
              </span>
            </Link>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM20 5.5A2.5 2.5 0 0 0 17.5 3H13v17a2 2 0 0 1 2-2h2.5a2.5 2.5 0 0 1 2.5 2.5v-15Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              }
              label="Total Posts"
              value={statistics.totalPosts}
            />
            <StatCard
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm7-1a3 3 0 1 0 0-6M2.5 21a6.5 6.5 0 0 1 13 0m1-6a5.5 5.5 0 0 1 5 5.5"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              }
              label="Total Users"
              value={statistics.totalUsers}
            />
            <StatCard
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="m4 7 4 4 4-6 4 6 4-4-2 10H6L4 7Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M6 20h12"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.8"
                  />
                </svg>
              }
              label="Total Admins"
              value={statistics.totalAdmins}
            />
            <StatCard
              icon={
                <svg
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    cx="12"
                    cy="8"
                    r="4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M4.5 21a7.5 7.5 0 0 1 15 0"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.8"
                  />
                </svg>
              }
              label="Total User Accounts"
              value={statistics.totalUserAccounts}
            />
          </div>
        </section>

        <section
          aria-labelledby="recent-posts-heading"
          className="mt-10"
        >
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                Content management
              </p>
              <h2
                className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
                id="recent-posts-heading"
              >
                Recent posts
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Manage the five newest articles saved in this browser.
              </p>
            </div>
            <Link
              className="inline-flex shrink-0 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 sm:hidden"
              to="/blogs"
            >
              Browse all posts
            </Link>
          </div>

          {deleteError ? (
            <p
              className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700"
              id="dashboard-delete-error"
              role="alert"
            >
              {deleteError}
            </p>
          ) : null}

          {recentPosts.length > 0 ? (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <ul className="divide-y divide-slate-200">
                {recentPosts.map((post) => {
                  const mayModify = canModifyPost(session, post);

                  return (
                    <li
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                      key={post.id}
                    >
                      <div className="min-w-0">
                        <Link
                          className="rounded-sm text-lg font-bold text-slate-900 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                          to={`/blog/${encodeURIComponent(post.id)}`}
                        >
                          {post.title}
                        </Link>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500">
                          <span className="font-medium text-slate-600">
                            {post.authorName}
                          </span>
                          <span aria-hidden="true">•</span>
                          <time dateTime={post.createdAt}>
                            {formatPostDate(post.createdAt)}
                          </time>
                        </div>
                      </div>

                      {mayModify ? (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          <Link
                            aria-label={`Edit ${post.title}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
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
                              deleteError
                                ? 'dashboard-delete-error'
                                : undefined
                            }
                            aria-label={`Delete ${post.title}`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
                            onClick={() => handleDelete(post.id)}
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
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-sm">
              <span
                aria-hidden="true"
                className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-indigo-100 text-indigo-700"
              >
                <svg
                  className="h-7 w-7"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11a2 2 0 0 1 2 2v15a2 2 0 0 0-2-2H6.5A2.5 2.5 0 0 0 4 20.5v-15ZM20 5.5A2.5 2.5 0 0 0 17.5 3H13v17a2 2 0 0 1 2-2h2.5a2.5 2.5 0 0 1 2.5 2.5v-15Z"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.8"
                  />
                </svg>
              </span>
              <h3 className="mt-4 text-xl font-bold text-slate-900">
                No posts yet
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Publish the first local article to start building your
                WriteSpace library.
              </p>
              <Link
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                to="/write"
              >
                Write the first post
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}