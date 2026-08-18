import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogCard } from '../components/BlogCard';
import { getSession } from '../utils/auth';
import { ROLES, UI_LIMITS } from '../utils/constants';
import { getPosts } from '../utils/storage';

const features = [
  {
    title: 'Write without distractions',
    description:
      'Create and edit plain-text posts in a focused, accessible writing space.',
    icon: (
      <svg
        aria-hidden="true"
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M4 20h4l11-11a2.83 2.83 0 0 0-4-4L4 16v4Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="m13.5 6.5 4 4M4 20h16"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
  {
    title: 'Keep everything local',
    description:
      'Your accounts and articles remain in this browser with no external data service.',
    icon: (
      <svg
        aria-hidden="true"
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M5 5.5C5 4.12 8.13 3 12 3s7 1.12 7 2.5S15.87 8 12 8 5 6.88 5 5.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M5 5.5v6C5 12.88 8.13 14 12 14s7-1.12 7-2.5v-6M5 11.5v6C5 18.88 8.13 20 12 20s7-1.12 7-2.5v-6"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
  {
    title: 'Manage with confidence',
    description:
      'Role-aware controls help authors manage their work and Admins oversee the space.',
    icon: (
      <svg
        aria-hidden="true"
        className="h-6 w-6"
        fill="none"
        viewBox="0 0 24 24"
      >
        <path
          d="M12 3 5 6v5c0 4.55 2.91 8.44 7 10 4.09-1.56 7-5.45 7-10V6l-7-3Z"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
        <path
          d="m9 12 2 2 4-4"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    ),
  },
];

export default function LandingPage() {
  const [recentPosts, setRecentPosts] = useState([]);
  const session = getSession();
  const dashboardPath =
    session?.role === ROLES.ADMIN ? '/admin' : '/blogs';
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const posts = getPosts()
      .slice()
      .sort(
        (firstPost, secondPost) =>
          Date.parse(secondPost.createdAt) -
          Date.parse(firstPost.createdAt),
      )
      .slice(0, UI_LIMITS.LANDING_POSTS);

    setRecentPosts(posts);
  }, []);

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col bg-slate-50">
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 text-white">
          <div
            aria-hidden="true"
            className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div className="max-w-2xl">
              <span className="inline-flex rounded-full border border-indigo-300/30 bg-indigo-300/10 px-3 py-1 text-sm font-semibold text-indigo-100">
                Your browser-local writing space
              </span>
              <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                Make room for ideas worth sharing.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-8 text-slate-200">
                Discover thoughtful posts, shape your own stories, and
                manage a personal blog that stays entirely in your
                browser.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {session ? (
                  <>
                    <Link
                      className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                      to={dashboardPath}
                    >
                      Go to dashboard
                    </Link>
                    <Link
                      className="inline-flex items-center justify-center rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                      to="/write"
                    >
                      Write a post
                    </Link>
                  </>
                ) : (
                  <>
                    <Link
                      className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                      to="/register"
                    >
                      Start writing
                    </Link>
                    <Link
                      className="inline-flex items-center justify-center rounded-xl border border-white/30 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-950"
                      to="/login"
                    >
                      Sign in
                    </Link>
                  </>
                )}
              </div>

              {!session ? (
                <p className="mt-4 text-sm text-indigo-100">
                  Sign in to read full posts and publish your own.
                </p>
              ) : null}
            </div>

            <div
              aria-hidden="true"
              className="mx-auto w-full max-w-md animate-bounce motion-reduce:animate-none"
            >
              <div className="rotate-2 rounded-3xl border border-white/20 bg-white/10 p-4 shadow-2xl backdrop-blur-sm motion-reduce:transform-none">
                <div className="-rotate-3 rounded-2xl bg-white p-6 text-slate-900 shadow-xl motion-reduce:transform-none">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-red-400" />
                    <span className="h-3 w-3 rounded-full bg-amber-400" />
                    <span className="h-3 w-3 rounded-full bg-emerald-400" />
                  </div>
                  <div className="mt-8 h-3 w-24 rounded-full bg-indigo-200" />
                  <div className="mt-4 h-6 w-4/5 rounded-full bg-slate-800" />
                  <div className="mt-3 h-6 w-3/5 rounded-full bg-slate-800" />
                  <div className="mt-7 space-y-3">
                    <div className="h-3 rounded-full bg-slate-200" />
                    <div className="h-3 rounded-full bg-slate-200" />
                    <div className="h-3 w-4/5 rounded-full bg-slate-200" />
                  </div>
                  <div className="mt-8 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-indigo-100" />
                    <div className="space-y-2">
                      <div className="h-3 w-24 rounded-full bg-slate-300" />
                      <div className="h-2 w-16 rounded-full bg-slate-200" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="features-heading"
          className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
              Simple by design
            </p>
            <h2
              className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              id="features-heading"
            >
              Everything you need to find your voice
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <article
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                key={feature.title}
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                  {feature.icon}
                </span>
                <h3 className="mt-5 text-lg font-bold text-slate-900">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="latest-posts-heading"
          className="border-y border-slate-200 bg-white"
        >
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
                  Fresh from WriteSpace
                </p>
                <h2
                  className="mt-2 text-3xl font-bold tracking-tight text-slate-900"
                  id="latest-posts-heading"
                >
                  Latest posts
                </h2>
                <p className="mt-3 max-w-2xl text-slate-600">
                  Explore the newest ideas saved in this browser.
                </p>
              </div>

              {session ? (
                <Link
                  className="inline-flex shrink-0 items-center font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                  to="/blogs"
                >
                  View all posts
                  <span aria-hidden="true" className="ml-2">
                    →
                  </span>
                </Link>
              ) : (
                <Link
                  className="inline-flex shrink-0 items-center font-semibold text-indigo-700 hover:text-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                  to="/login"
                >
                  Sign in to explore
                  <span aria-hidden="true" className="ml-2">
                    →
                  </span>
                </Link>
              )}
            </div>

            {recentPosts.length > 0 ? (
              <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {recentPosts.map((post, index) => (
                  <BlogCard
                    index={index}
                    key={post.id}
                    post={post}
                    session={session}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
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
                <h3 className="mt-4 text-lg font-bold text-slate-900">
                  No posts yet
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                  This local writing space is ready for its first
                  story.
                </p>
                <Link
                  className="mt-6 inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
                  to={session ? '/write' : '/register'}
                >
                  {session ? 'Write the first post' : 'Create an account'}
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center text-white shadow-xl sm:px-12">
            <h2 className="text-3xl font-bold tracking-tight">
              Ready to make space for your next idea?
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-slate-300">
              Join your local writing community and turn a blank page
              into something worth remembering.
            </p>
            <Link
              className="mt-7 inline-flex items-center justify-center rounded-xl bg-indigo-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-slate-900"
              to={session ? '/write' : '/register'}
            >
              {session ? 'Write a new post' : 'Get started'}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {currentYear} WriteSpace. All rights reserved.</p>
          <p>Your writing stays in this browser.</p>
        </div>
      </footer>
    </div>
  );
}