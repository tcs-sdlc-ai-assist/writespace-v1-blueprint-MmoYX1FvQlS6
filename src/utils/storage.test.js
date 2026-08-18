import {
  getPosts,
  getUsers,
  savePosts,
  saveUsers,
} from './storage';
import { STORAGE_KEYS } from './constants';

const validPost = {
  id: 'post-1',
  title: 'A local post',
  content: 'This post is stored entirely in the browser.',
  createdAt: '2026-08-18T10:30:00.000Z',
  authorId: 'user-1',
  authorName: 'Jane Demo',
};

const validUser = {
  id: 'user-1',
  displayName: 'Jane Demo',
  username: 'jane_demo',
  password: 'fake-password',
  role: 'user',
  createdAt: '2026-08-18T09:00:00.000Z',
};

describe('Storage adapter', () => {
  describe('getPosts', () => {
    it('returns an empty array when no posts have been stored', () => {
      expect(getPosts()).toEqual([]);
    });

    it('returns a valid stored posts collection', () => {
      localStorage.setItem(
        STORAGE_KEYS.POSTS,
        JSON.stringify([validPost]),
      );

      expect(getPosts()).toEqual([validPost]);
    });

    it('returns an empty array when stored post JSON is malformed', () => {
      localStorage.setItem(STORAGE_KEYS.POSTS, '{invalid-json');

      expect(getPosts()).toEqual([]);
    });

    it('returns an empty array when the stored posts value is not an array', () => {
      localStorage.setItem(
        STORAGE_KEYS.POSTS,
        JSON.stringify(validPost),
      );

      expect(getPosts()).toEqual([]);
    });

    it('returns an empty array when a stored post has an invalid shape', () => {
      localStorage.setItem(
        STORAGE_KEYS.POSTS,
        JSON.stringify([{ ...validPost, title: '   ' }]),
      );

      expect(getPosts()).toEqual([]);
    });

    it('returns an empty array when stored posts contain duplicate IDs', () => {
      localStorage.setItem(
        STORAGE_KEYS.POSTS,
        JSON.stringify([
          validPost,
          { ...validPost, title: 'Another post' },
        ]),
      );

      expect(getPosts()).toEqual([]);
    });

    it('returns an empty array when localStorage is unavailable', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'getItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(getPosts()).toEqual([]);
    });
  });

  describe('savePosts', () => {
    it('stores a valid posts collection and reports success', () => {
      const result = savePosts([validPost]);

      expect(result).toEqual({ ok: true, error: null });
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)),
      ).toEqual([validPost]);
    });

    it('rejects an invalid posts collection without changing storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.POSTS,
        JSON.stringify([validPost]),
      );

      const result = savePosts([{ ...validPost, content: '' }]);

      expect(result).toEqual({
        ok: false,
        error: 'STORAGE_CORRUPT',
      });
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS)),
      ).toEqual([validPost]);
    });

    it('reports corrupt storage when a valid-shaped post cannot be serialized', () => {
      const cyclicPost = { ...validPost };
      cyclicPost.reference = cyclicPost;

      const result = savePosts([cyclicPost]);

      expect(result).toEqual({
        ok: false,
        error: 'STORAGE_CORRUPT',
      });
      expect(localStorage.getItem(STORAGE_KEYS.POSTS)).toBeNull();
    });

    it('reports quota errors when localStorage is full', () => {
      const quotaError = new Error('Storage quota exceeded');
      quotaError.name = 'QuotaExceededError';

      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw quotaError;
      });

      expect(savePosts([validPost])).toEqual({
        ok: false,
        error: 'STORAGE_QUOTA',
      });
    });

    it('reports unavailable storage for non-quota write failures', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(savePosts([validPost])).toEqual({
        ok: false,
        error: 'STORAGE_UNAVAILABLE',
      });
    });
  });

  describe('getUsers', () => {
    it('returns an empty array when no users have been stored', () => {
      expect(getUsers()).toEqual([]);
    });

    it('returns a valid stored users collection', () => {
      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify([validUser]),
      );

      expect(getUsers()).toEqual([validUser]);
    });

    it('returns an empty array when stored user JSON is malformed', () => {
      localStorage.setItem(STORAGE_KEYS.USERS, '[invalid-json');

      expect(getUsers()).toEqual([]);
    });

    it('returns an empty array when the stored users value is not an array', () => {
      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify(validUser),
      );

      expect(getUsers()).toEqual([]);
    });

    it('returns an empty array when a stored user has an invalid shape', () => {
      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify([{ ...validUser, role: 'editor' }]),
      );

      expect(getUsers()).toEqual([]);
    });

    it('returns an empty array for case-insensitive duplicate usernames', () => {
      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify([
          validUser,
          {
            ...validUser,
            id: 'user-2',
            username: 'JANE_DEMO',
          },
        ]),
      );

      expect(getUsers()).toEqual([]);
    });

    it('returns an empty array when localStorage is unavailable', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'getItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(getUsers()).toEqual([]);
    });
  });

  describe('saveUsers', () => {
    it('stores a valid users collection and reports success', () => {
      const result = saveUsers([validUser]);

      expect(result).toEqual({ ok: true, error: null });
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)),
      ).toEqual([validUser]);
    });

    it('rejects an invalid users collection without changing storage', () => {
      localStorage.setItem(
        STORAGE_KEYS.USERS,
        JSON.stringify([validUser]),
      );

      const result = saveUsers([
        { ...validUser, username: 'invalid username' },
      ]);

      expect(result).toEqual({
        ok: false,
        error: 'STORAGE_CORRUPT',
      });
      expect(
        JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)),
      ).toEqual([validUser]);
    });

    it('reports quota errors when saving users exceeds storage capacity', () => {
      const quotaError = new Error('Storage quota exceeded');
      quotaError.name = 'NS_ERROR_DOM_QUOTA_REACHED';

      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw quotaError;
      });

      expect(saveUsers([validUser])).toEqual({
        ok: false,
        error: 'STORAGE_QUOTA',
      });
    });

    it('reports unavailable storage when a user write fails', () => {
      vi.spyOn(
        Object.getPrototypeOf(localStorage),
        'setItem',
      ).mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      expect(saveUsers([validUser])).toEqual({
        ok: false,
        error: 'STORAGE_UNAVAILABLE',
      });
    });
  });
});