import { useEffect, useState } from 'react';
import {
  Link,
  useNavigate,
  useParams,
} from 'react-router-dom';
import { canModifyPost, getSession } from '../utils/auth';
import { UI_LIMITS } from '../utils/constants';
import { getPosts, savePosts } from '../utils/storage';

const EMPTY_ERRORS = Object.freeze({
  title: '',
  content: '',
});

function validatePost({ content, title }) {
  const errors = { ...EMPTY_ERRORS };
  const normalizedTitle = title.trim();

  if (!normalizedTitle) {
    errors.title = 'Title is required.';
  } else if (
    normalizedTitle.length > UI_LIMITS.POST_TITLE_MAX_LENGTH
  ) {
    errors.title = `Title must be ${UI_LIMITS.POST_TITLE_MAX_LENGTH} characters or fewer.`;
  }

  if (!content.trim()) {
    errors.content = 'Content is required.';
  } else if (content.length > UI_LIMITS.POST_CONTENT_MAX_LENGTH) {
    errors.content = `Content must be ${UI_LIMITS.POST_CONTENT_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}

function hasValidationErrors(errors) {
  return Object.values(errors).some(Boolean);
}

export default function WriteBlog() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = typeof id === 'string';
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({ ...EMPTY_ERRORS });
  const [storageError, setStorageError] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [isNotFound, setIsNotFound] = useState(false);

  useEffect(() => {
    setErrors({ ...EMPTY_ERRORS });
    setStorageError('');
    setIsLoaded(false);
    setIsNotFound(false);

    const currentSession = getSession();

    if (!currentSession) {
      navigate('/login', { replace: true });
      return;
    }

    if (!isEditMode) {
      setTitle('');
      setContent('');
      setIsLoaded(true);
      return;
    }

    const selectedPost = getPosts().find(
      (candidate) => candidate.id === id,
    );

    if (!selectedPost) {
      setIsNotFound(true);
      setIsLoaded(true);
      return;
    }

    if (!canModifyPost(currentSession, selectedPost)) {
      navigate('/blogs', { replace: true });
      return;
    }

    setTitle(selectedPost.title);
    setContent(selectedPost.content);
    setIsLoaded(true);
  }, [id, isEditMode, navigate]);

  function clearFieldError(fieldName) {
    setErrors((currentErrors) => ({
      ...currentErrors,
      [fieldName]: '',
    }));
    setStorageError('');
  }

  function handleCancel() {
    if (isEditMode && id) {
      navigate(`/blog/${encodeURIComponent(id)}`);
      return;
    }

    navigate('/blogs');
  }

  function handleSubmit(event) {
    event.preventDefault();
    setStorageError('');

    const validationErrors = validatePost({ content, title });

    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    const currentSession = getSession();

    if (!currentSession) {
      navigate('/login', { replace: true });
      return;
    }

    const posts = getPosts();
    const normalizedTitle = title.trim();
    let savedPostId;
    let nextPosts;

    if (isEditMode) {
      const selectedPost = posts.find(
        (candidate) => candidate.id === id,
      );

      if (!selectedPost) {
        setIsNotFound(true);
        setIsLoaded(true);
        return;
      }

      if (!canModifyPost(currentSession, selectedPost)) {
        navigate('/blogs', { replace: true });
        return;
      }

      savedPostId = selectedPost.id;
      nextPosts = posts.map((post) =>
        post.id === selectedPost.id
          ? {
              ...post,
              title: normalizedTitle,
              content,
            }
          : post,
      );
    } else {
      let postId;
      let createdAt;

      try {
        postId = window.crypto.randomUUID();
        createdAt = new Date().toISOString();
      } catch {
        setStorageError(
          'Unable to create this post in this browser. Please try again.',
        );
        return;
      }

      if (
        typeof postId !== 'string' ||
        postId.trim().length === 0 ||
        posts.some((post) => post.id === postId)
      ) {
        setStorageError(
          'Unable to create a unique post identifier. Please try again.',
        );
        return;
      }

      savedPostId = postId;
      nextPosts = [
        ...posts,
        {
          id: postId,
          title: normalizedTitle,
          content,
          createdAt,
          authorId: currentSession.userId,
          authorName: currentSession.displayName,
        },
      ];
    }

    const saveResult = savePosts(nextPosts);

    if (!saveResult.ok) {
      setStorageError(
        'Unable to save this post because browser storage is unavailable or full. Your text has been preserved so you can try again.',
      );
      return;
    }

    setErrors({ ...EMPTY_ERRORS });
    navigate(`/blog/${encodeURIComponent(savedPostId)}`, {
      replace: true,
    });
  }

  if (!isLoaded) {
    return (
      <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
        <div
          aria-live="polite"
          className="mx-auto max-w-4xl px-4 py-16 text-center text-slate-600 sm:px-6 lg:px-8"
          role="status"
        >
          {isEditMode ? 'Loading post…' : 'Preparing editor…'}
        </div>
      </main>
    );
  }

  if (isNotFound) {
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
            This post may have been deleted, or the edit link may be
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

  return (
    <main className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-indigo-700">
            {isEditMode ? 'Edit article' : 'New article'}
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {isEditMode ? 'Edit your post' : 'Write a new post'}
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            {isEditMode
              ? 'Refine your title and content, then save your changes.'
              : 'Turn your idea into a plain-text article stored in this browser.'}
          </p>
        </div>

        <form
          className="mt-8 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8"
          noValidate
          onSubmit={handleSubmit}
        >
          <div>
            <label
              className="block text-sm font-semibold text-slate-800"
              htmlFor="post-title"
            >
              Title
            </label>
            <input
              aria-describedby={
                errors.title
                  ? 'post-title-error'
                  : 'post-title-help'
              }
              aria-invalid={Boolean(errors.title)}
              autoFocus
              className="mt-2 block w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              id="post-title"
              maxLength={UI_LIMITS.POST_TITLE_MAX_LENGTH}
              name="title"
              onChange={(event) => {
                setTitle(event.target.value);
                clearFieldError('title');
              }}
              placeholder="Give your post a clear title"
              required
              type="text"
              value={title}
            />
            {errors.title ? (
              <p
                className="mt-2 text-sm font-medium text-red-700"
                id="post-title-error"
              >
                {errors.title}
              </p>
            ) : (
              <p
                className="mt-2 text-xs leading-5 text-slate-500"
                id="post-title-help"
              >
                Up to {UI_LIMITS.POST_TITLE_MAX_LENGTH} characters.
              </p>
            )}
          </div>

          <div className="mt-6">
            <div className="flex items-end justify-between gap-4">
              <label
                className="block text-sm font-semibold text-slate-800"
                htmlFor="post-content"
              >
                Content
              </label>
              <span
                aria-live="polite"
                className="shrink-0 text-xs font-medium text-slate-500"
                id="post-content-counter"
              >
                {content.length} / {UI_LIMITS.POST_CONTENT_MAX_LENGTH}
              </span>
            </div>
            <textarea
              aria-describedby={
                errors.content
                  ? 'post-content-error post-content-counter'
                  : 'post-content-help post-content-counter'
              }
              aria-invalid={Boolean(errors.content)}
              className="mt-2 block min-h-72 w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20"
              id="post-content"
              maxLength={UI_LIMITS.POST_CONTENT_MAX_LENGTH}
              name="content"
              onChange={(event) => {
                setContent(event.target.value);
                clearFieldError('content');
              }}
              placeholder="Write your story here…"
              required
              rows="14"
              value={content}
            />
            {errors.content ? (
              <p
                className="mt-2 text-sm font-medium text-red-700"
                id="post-content-error"
              >
                {errors.content}
              </p>
            ) : (
              <p
                className="mt-2 text-xs leading-5 text-slate-500"
                id="post-content-help"
              >
                Plain text and line breaks will be preserved.
              </p>
            )}
          </div>

          {storageError ? (
            <p
              className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-700"
              role="alert"
            >
              {storageError}
            </p>
          ) : null}

          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-end">
            <button
              className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              onClick={handleCancel}
              type="button"
            >
              Cancel
            </button>
            <button
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2"
              type="submit"
            >
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
              >
                <path
                  d="M5 4h12l2 2v14H5V4Z"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
                <path
                  d="M8 4v6h8V4M8 20v-6h8v6"
                  stroke="currentColor"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              {isEditMode ? 'Save changes' : 'Publish post'}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}