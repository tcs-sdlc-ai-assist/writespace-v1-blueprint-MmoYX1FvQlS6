import {
  authenticate,
  canModifyPost,
  clearSession,
  getSession,
  setSession,
} from './auth';
import { STORAGE_KEYS } from './constants';
import { saveUsers } from './storage';

const validUser = {
  id: 'user-1',
  displayName: 'Jane Demo',
  username: 'jane_demo',
  password: 'fake-password',
  role: 'user',
  createdAt: '2026-08-18T09:00:00.000Z',
};

const validSession = {
  userId: validUser.id,
  username: validUser.username,
  displayName: validUser.displayName,
  role: validUser.role,
};

const validPost = {
  id: 'post-1',
  title: 'A local post',
  content: 'This post is stored entirely in the browser.',
  createdAt: '2026-08-18T10:30:00.000Z',
  authorId: validUser.id,
  authorName: validUser.displayName,
};

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('Authentication adapter', () => {
  describe('authenticate', () => {
    it('authenticates the default Admin with case-insensitive username matching', () => {
      expect(authenticate(' ADMIN ', 'admin')).toEqual({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });
    });

    it('gives the default Admin precedence over a stored account with the same username', () => {
      const storedAdminImpostor = {
        ...validUser,
        id: 'stored-admin',
        displayName: 'Stored Admin',
        username: 'admin',
        password: 'admin',
      };

      expect(saveUsers([storedAdminImpostor])).toEqual({
        ok: true,
        error: null,
      });

      expect(authenticate('admin', 'admin')).toEqual({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });
    });

    it('authenticates a stored user with trimmed case-insensitive username matching', () => {
      expect(saveUsers([validUser])).toEqual({
        ok: true,
        error: null,
      });

      expect(authenticate(' JANE_DEMO ', 'fake-password')).toEqual(
        validSession,
      );
    });

    it('requires an exact password match for stored users', () => {
      saveUsers([validUser]);

      expect(authenticate('jane_demo', 'FAKE-PASSWORD')).toBeNull();
    });

    it('returns null for an unknown username or invalid credentials', () => {
      saveUsers([validUser]);

      expect(authenticate('unknown_user', 'fake-password')).toBeNull();
      expect(authenticate('jane_demo', 'wrong-password')).toBeNull();
    });

    it('returns null when credentials are not strings', () => {
      expect(authenticate(null, 'admin')).toBeNull();
      expect(authenticate('admin', null)).toBeNull();
      expect(authenticate(undefined, undefined)).toBeNull();
    });

    it('still authenticates the virtual Admin when user storage is unavailable', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'getItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(authenticate('admin', 'admin')).toEqual({
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      });
    });

    it('returns null for stored-user credentials when user storage is malformed', () => {
      localStorage.setItem(STORAGE_KEYS.USERS, '{invalid-json');

      expect(authenticate('jane_demo', 'fake-password')).toBeNull();
    });
  });

  describe('session lifecycle', () => {
    it('stores and recovers a valid session', () => {
      expect(setSession(validSession)).toEqual({
        ok: true,
        error: null,
      });

      expect(getSession()).toEqual(validSession);
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION)),
      ).toEqual(validSession);
    });

    it('returns null when no session has been stored', () => {
      expect(getSession()).toBeNull();
    });

    it('returns null when stored session JSON is malformed', () => {
      localStorage.setItem(STORAGE_KEYS.SESSION, '{invalid-json');

      expect(getSession()).toBeNull();
    });

    it('returns null when the stored session has an invalid shape', () => {
      localStorage.setItem(
        STORAGE_KEYS.SESSION,
        JSON.stringify({
          ...validSession,
          role: 'editor',
        }),
      );

      expect(getSession()).toBeNull();
    });

    it('returns null when session storage cannot be read', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'getItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(getSession()).toBeNull();
    });

    it('rejects an invalid session without changing the stored session', () => {
      localStorage.setItem(
        STORAGE_KEYS.SESSION,
        JSON.stringify(validSession),
      );

      expect(
        setSession({
          ...validSession,
          username: 'invalid username',
        }),
      ).toEqual({
        ok: false,
        error: 'STORAGE_CORRUPT',
      });

      expect(getSession()).toEqual(validSession);
    });

    it('reports corrupt storage when a valid-shaped session cannot be serialized', () => {
      const cyclicSession = { ...validSession };
      cyclicSession.reference = cyclicSession;

      expect(setSession(cyclicSession)).toEqual({
        ok: false,
        error: 'STORAGE_CORRUPT',
      });
      expect(
        localStorage.getItem(STORAGE_KEYS.SESSION),
      ).toBeNull();
    });

    it('reports quota errors when session storage is full', () => {
      const quotaError = new Error('Storage quota exceeded');
      quotaError.name = 'QuotaExceededError';

      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw quotaError;
      });

      expect(setSession(validSession)).toEqual({
        ok: false,
        error: 'STORAGE_QUOTA',
      });
    });

    it('reports unavailable storage when a session write fails', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(setSession(validSession)).toEqual({
        ok: false,
        error: 'STORAGE_UNAVAILABLE',
      });
    });

    it('clears the current session without removing users or posts', () => {
      localStorage.setItem(
        STORAGE_KEYS.SESSION,
        JSON.stringify(validSession),
      );
      localStorage.setItem(STORAGE_KEYS.USERS, 'stored-users');
      localStorage.setItem(STORAGE_KEYS.POSTS, 'stored-posts');

      expect(clearSession()).toEqual({
        ok: true,
        error: null,
      });
      expect(
        localStorage.getItem(STORAGE_KEYS.SESSION),
      ).toBeNull();
      expect(localStorage.getItem(STORAGE_KEYS.USERS)).toBe(
        'stored-users',
      );
      expect(localStorage.getItem(STORAGE_KEYS.POSTS)).toBe(
        'stored-posts',
      );
    });

    it('reports unavailable storage when clearing the session fails', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'removeItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(clearSession()).toEqual({
        ok: false,
        error: 'STORAGE_UNAVAILABLE',
      });
    });
  });

  describe('canModifyPost', () => {
    it('allows an Admin to modify any valid post', () => {
      const adminSession = {
        userId: 'admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'admin',
      };

      expect(canModifyPost(adminSession, validPost)).toBe(true);
    });

    it('allows a regular user to modify their own post', () => {
      expect(canModifyPost(validSession, validPost)).toBe(true);
    });

    it('prevents a regular user from modifying another user post', () => {
      const nonOwnerSession = {
        userId: 'user-2',
        username: 'other_user',
        displayName: 'Other User',
        role: 'user',
      };

      expect(canModifyPost(nonOwnerSession, validPost)).toBe(false);
    });

    it('rejects modification when the session is absent or invalid', () => {
      expect(canModifyPost(null, validPost)).toBe(false);
      expect(
        canModifyPost(
          {
            ...validSession,
            role: 'editor',
          },
          validPost,
        ),
      ).toBe(false);
    });

    it('rejects modification when the post is absent or lacks a valid author ID', () => {
      expect(canModifyPost(validSession, null)).toBe(false);
      expect(
        canModifyPost(validSession, {
          ...validPost,
          authorId: '   ',
        }),
      ).toBe(false);
      expect(canModifyPost(validSession, [])).toBe(false);
    });
  });
});