export const STORAGE_KEYS = Object.freeze({
  POSTS: 'writespace_posts',
  USERS: 'writespace_users',
  SESSION: 'writespace_session',
});

export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

export const DEFAULT_ADMIN = Object.freeze({
  id: 'admin',
  userId: 'admin',
  username: 'admin',
  password: 'admin',
  displayName: 'Admin',
  role: ROLES.ADMIN,
});

export const DATE_FORMAT_OPTIONS = Object.freeze({
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

export const UI_LIMITS = Object.freeze({
  LANDING_POSTS: 3,
  DASHBOARD_RECENT_POSTS: 5,
  POST_EXCERPT_LENGTH: 120,
  DISPLAY_NAME_MAX_LENGTH: 80,
  USERNAME_MIN_LENGTH: 3,
  USERNAME_MAX_LENGTH: 32,
  PASSWORD_MIN_LENGTH: 4,
  POST_TITLE_MAX_LENGTH: 160,
  POST_CONTENT_MAX_LENGTH: 20000,
});

export const USERNAME_PATTERN = /^[A-Za-z0-9_-]+$/;