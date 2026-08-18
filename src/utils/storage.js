import {
  ROLES,
  STORAGE_KEYS,
  UI_LIMITS,
  USERNAME_PATTERN,
} from './constants';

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
 *   id: string,
 *   displayName: string,
 *   username: string,
 *   password: string,
 *   role: 'admin' | 'user',
 *   createdAt: string
 * }} User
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

function isValidDate(value) {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    Number.isFinite(Date.parse(value))
  );
}

function isValidPost(post) {
  return (
    post !== null &&
    typeof post === 'object' &&
    !Array.isArray(post) &&
    isNonEmptyString(post.id, 200) &&
    isNonEmptyString(post.title, UI_LIMITS.POST_TITLE_MAX_LENGTH) &&
    isNonEmptyString(post.content, UI_LIMITS.POST_CONTENT_MAX_LENGTH) &&
    isValidDate(post.createdAt) &&
    isNonEmptyString(post.authorId, 200) &&
    isNonEmptyString(
      post.authorName,
      UI_LIMITS.DISPLAY_NAME_MAX_LENGTH,
    )
  );
}

function isValidUser(user) {
  if (
    user === null ||
    typeof user !== 'object' ||
    Array.isArray(user) ||
    !isNonEmptyString(user.id, 200) ||
    !isNonEmptyString(
      user.displayName,
      UI_LIMITS.DISPLAY_NAME_MAX_LENGTH,
    ) ||
    typeof user.username !== 'string' ||
    user.username.length < UI_LIMITS.USERNAME_MIN_LENGTH ||
    user.username.length > UI_LIMITS.USERNAME_MAX_LENGTH ||
    !USERNAME_PATTERN.test(user.username) ||
    typeof user.password !== 'string' ||
    user.password.length < UI_LIMITS.PASSWORD_MIN_LENGTH ||
    (user.role !== ROLES.ADMIN && user.role !== ROLES.USER) ||
    !isValidDate(user.createdAt)
  ) {
    return false;
  }

  return true;
}

function hasUniqueValues(records, getValue) {
  const values = new Set();

  for (const record of records) {
    const value = getValue(record);

    if (values.has(value)) {
      return false;
    }

    values.add(value);
  }

  return true;
}

function isValidPostsCollection(value) {
  return (
    Array.isArray(value) &&
    value.every(isValidPost) &&
    hasUniqueValues(value, (post) => post.id)
  );
}

function isValidUsersCollection(value) {
  return (
    Array.isArray(value) &&
    value.every(isValidUser) &&
    hasUniqueValues(value, (user) => user.id) &&
    hasUniqueValues(value, (user) => user.username.toLowerCase())
  );
}

function readCollection(key, validator) {
  try {
    const serializedValue = localStorage.getItem(key);

    if (serializedValue === null) {
      return [];
    }

    const parsedValue = JSON.parse(serializedValue);
    return validator(parsedValue) ? parsedValue : [];
  } catch {
    return [];
  }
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

function writeCollection(key, value, validator) {
  if (!validator(value)) {
    return {
      ok: false,
      error: STORAGE_ERRORS.CORRUPT,
    };
  }

  let serializedValue;

  try {
    serializedValue = JSON.stringify(value);
  } catch {
    return {
      ok: false,
      error: STORAGE_ERRORS.CORRUPT,
    };
  }

  try {
    localStorage.setItem(key, serializedValue);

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
 * Returns all valid locally stored posts, or an empty array when storage is
 * unavailable, malformed, or contains invalid records.
 *
 * @returns {Array<Post>}
 */
export function getPosts() {
  return readCollection(STORAGE_KEYS.POSTS, isValidPostsCollection);
}

/**
 * Replaces the locally stored posts collection.
 *
 * @param {Array<Post>} posts
 * @returns {StorageResult}
 */
export function savePosts(posts) {
  return writeCollection(
    STORAGE_KEYS.POSTS,
    posts,
    isValidPostsCollection,
  );
}

/**
 * Returns all valid locally stored users, or an empty array when storage is
 * unavailable, malformed, or contains invalid records.
 *
 * @returns {Array<User>}
 */
export function getUsers() {
  return readCollection(STORAGE_KEYS.USERS, isValidUsersCollection);
}

/**
 * Replaces the locally stored users collection.
 *
 * @param {Array<User>} users
 * @returns {StorageResult}
 */
export function saveUsers(users) {
  return writeCollection(
    STORAGE_KEYS.USERS,
    users,
    isValidUsersCollection,
  );
}