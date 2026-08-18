import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BlogCard } from '../components/BlogCard';
import { getSession } from '../utils/auth';
import { getPosts } from '../utils/storage';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const session = getSession();

  useEffect(() => {
    const sortedPosts = getPosts()
      .slice()
      .sort(
        (firstPost, secondPost) =>
          Date.parse(secondPost.createdAt) -
          Date.parse(firstPost.createdAt),
      );

    setPosts(sortedPosts);
  }, []);

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <section
        aria-labelledby="blogs-heading"
        className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
              Local stories
            </p>
            <h1
              className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
              id="blogs-heading"
            >
              Blogs
            </h1>
            <p className="mt-3 max-w-2xl leading-7 text-slate-600">
              Discover the latest ideas and stories saved in this
              browser.
            </p>
          </div>

          <Link
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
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
        </div>

        {posts.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => (
              <BlogCard
                index={index}
                key={post.id}
                post={post}
                session={session}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center shadow-sm">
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
            <h2 className="mt-4 text-xl font-bold text-slate-900">
              No posts yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
              This writing space is ready for its first story. Start
              with an idea and make it your own.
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
    </main>
  );
}