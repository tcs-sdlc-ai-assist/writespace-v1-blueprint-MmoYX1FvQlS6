import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { canModifyPost } from '../utils/auth';
import {
  DATE_FORMAT_OPTIONS,
  DEFAULT_ADMIN,
  ROLES,
  UI_LIMITS,
} from '../utils/constants';
import { getAvatar } from './Avatar';

const accentTreatments = [
  {
    border: 'border-t-indigo-500',
    badge: 'bg-indigo-50 text-indigo-700',
    label: 'Indigo',
  },
  {
    border: 'border-t-violet-500',
    badge: 'bg-violet-50 text-violet-700',
    label: 'Violet',
  },
  {
    border: 'border-t-sky-500',
    badge: 'bg-sky-50 text-sky-700',
    label: 'Sky',
  },
];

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

function createExcerpt(content) {
  if (content.length <= UI_LIMITS.POST_EXCERPT_LENGTH) {
    return content;
  }

  return `${content.slice(0, UI_LIMITS.POST_EXCERPT_LENGTH).trimEnd()}…`;
}

export function BlogCard({ index = 0, post, session = null }) {
  const normalizedIndex =
    Number.isInteger(index) && index >= 0 ? index : 0;
  const accent =
    accentTreatments[normalizedIndex % accentTreatments.length];
  const authorRole =
    post.authorId === DEFAULT_ADMIN.userId
      ? ROLES.ADMIN
      : ROLES.USER;
  const mayEdit = canModifyPost(session, post);

  return (
    <article
      className={`relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 border-t-4 ${accent.border} bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 motion-reduce:transform-none motion-reduce:transition-none`}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <span
          aria-label={`${accent.label} accent`}
          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${accent.badge}`}
        >
          Article
        </span>

        {mayEdit ? (
          <Link
            aria-label={`Edit ${post.title}`}
            className="relative z-20 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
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
        ) : null}
      </div>

      <div className="flex-1">
        <h2 className="text-xl font-bold leading-snug text-slate-900">
          <Link
            aria-label={`Read ${post.title}`}
            className="rounded-sm outline-none after:absolute after:inset-0 focus:outline-none"
            to={`/blog/${encodeURIComponent(post.id)}`}
          >
            {post.title}
          </Link>
        </h2>
        <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
          {createExcerpt(post.content)}
        </p>
      </div>

      <footer className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
        {getAvatar(authorRole)}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">
            {post.authorName}
          </p>
          <time
            className="text-xs text-slate-500"
            dateTime={post.createdAt}
          >
            {formatPostDate(post.createdAt)}
          </time>
        </div>
      </footer>
    </article>
  );
}

BlogCard.propTypes = {
  index: PropTypes.number,
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    authorName: PropTypes.string.isRequired,
  }).isRequired,
  session: PropTypes.shape({
    userId: PropTypes.string.isRequired,
    username: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    role: PropTypes.oneOf([ROLES.ADMIN, ROLES.USER]).isRequired,
  }),
};