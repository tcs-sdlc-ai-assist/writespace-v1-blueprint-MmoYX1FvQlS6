import {
  DEFAULT_ADMIN,
  ROLES,
  STORAGE_KEYS,
  UI_LIMITS,
  USERNAME_PATTERN,
} from './constants';
import { getUsers } from './storage';

/**
 * @typedef {{
 *   userId: string,
 *   username: string,
 *   displayName: string,
 *   role: 'admin' | 'user'
 * }} Session
 */

/**
 * @typedef {{
 *   id: string,
 *   title: string,
 *   content: string,
 *   createdAt: string,
 *   authorId: string,
 *   authorName: string
 * }} Post
 */

/**
 * @typedef {{
 *   ok: boolean,
 *   error: null | 'STORAGE_UNAVAILABLE' | 'STORAGE_CORRUPT' | 'STORAGE_QUOTA'
 * }} StorageResult
 */

const STORAGE_ERRORS = Object.freeze({
  UNAVAILABLE: 'STORAGE_UNAVAILABLE',
  CORRUPT: 'STORAGE_CORRUPT',
  QUOTA: 'STORAGE_QUOTA',
});

function isNonEmptyString(value, maxLength) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= maxLength
  );
}

function isValidSession(session) {
  return (
    session !== null &&
    typeof session === 'object' &&
    !Array.isArray(session) &&
    isNonEmptyString(session.userId, 200) &&
    typeof session.username === 'string' &&
    session.username.length >= UI_LIMITS.USERNAME_MIN_LENGTH &&
    session.username.length <= UI_LIMITS.USERNAME_MAX_LENGTH &&
    USERNAME_PATTERN.test(session.username) &&
    isNonEmptyString(
      session.displayName,
      UI_LIMITS.DISPLAY_NAME_MAX_LENGTH,
    ) &&
    (session.role === ROLES.ADMIN || session.role === ROLES.USER)
  );
}

function isQuotaError(error) {
  if (error === null || typeof error !== 'object') {
    return false;
  }

  return (
    error.name === 'QuotaExceededError' ||
    error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    error.code === 22 ||
    error.code === 1014
  );
}

function createAdminSession() {
  return {
    userId: DEFAULT_ADMIN.userId,
    username: DEFAULT_ADMIN.username,
    displayName: DEFAULT_ADMIN.displayName,
    role: DEFAULT_ADMIN.role,
  };
}

/**
 * Resolves the default Admin or a locally stored user from the supplied
 * credentials. Username matching is case-insensitive and passwords are
 * compared exactly.
 *
 * @param {string} username
 * @param {string} password
 * @returns {Session | null}
 */
export function authenticate(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') {
    return null;
  }

  const normalizedUsername = username.trim().toLowerCase();

  if (
    normalizedUsername === DEFAULT_ADMIN.username.toLowerCase() &&
    password === DEFAULT_ADMIN.password
  ) {
    return createAdminSession();
  }

  const user = getUsers().find(
    (candidate) =>
      candidate.username.toLowerCase() === normalizedUsername &&
      candidate.password === password,
  );

  if (!user) {
    return null;
  }

  return {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
  };
}

/**
 * Returns the current valid session, or null when no session exists or the
 * stored value is unavailable, malformed, or invalid.
 *
 * @returns {Session | null}
 */
export function getSession() {
  try {
    const serializedSession = localStorage.getItem(STORAGE_KEYS.SESSION);

    if (serializedSession === null) {
      return null;
    }

    const session = JSON.parse(serializedSession);
    return isValidSession(session) ? session : null;
  } catch {
    return null;
  }
}

/**
 * Persists a validated authenticated session.
 *
 * @param {Session} session
 * @returns {StorageResult}
 */
export function setSession(session) {
  if (!isValidSession(session)) {
    return {
      ok: false,
      error: STORAGE_ERRORS.CORRUPT,
    };
  }

  let serializedSession;

  try {
    serializedSession = JSON.stringify(session);
  } catch {
    return {
      ok: false,
      error: STORAGE_ERRORS.CORRUPT,
    };
  }

  try {
    localStorage.setItem(STORAGE_KEYS.SESSION, serializedSession);

    return {
      ok: true,
      error: null,
    };
  } catch (error) {
    return {
      ok: false,
      error: isQuotaError(error)
        ? STORAGE_ERRORS.QUOTA
        : STORAGE_ERRORS.UNAVAILABLE,
    };
  }
}

/**
 * Removes the current session without changing locally stored users or posts.
 *
 * @returns {StorageResult}
 */
export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEYS.SESSION);

    return {
      ok: true,
      error: null,
    };
  } catch (error) {
    return {
      ok: false,
      error: isQuotaError(error)
        ? STORAGE_ERRORS.QUOTA
        : STORAGE_ERRORS.UNAVAILABLE,
    };
  }
}

/**
 * Determines whether a session may edit or delete a post. Admins may modify
 * every existing post, while regular users may modify only their own posts.
 *
 * @param {Session | null} session
 * @param {Post | null} post
 * @returns {boolean}
 */
export function canModifyPost(session, post) {
  if (
    !isValidSession(session) ||
    post === null ||
    typeof post !== 'object' ||
    Array.isArray(post) ||
    !isNonEmptyString(post.authorId, 200)
  ) {
    return false;
  }

  return (
    session.role === ROLES.ADMIN ||
    session.userId === post.authorId
  );
}