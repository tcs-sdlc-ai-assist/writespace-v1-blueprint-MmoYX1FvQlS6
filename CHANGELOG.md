# Changelog

All notable changes to WriteSpace are documented in this file.

## [1.0.0] - 2026-08-18

Initial release of WriteSpace, a browser-local blog built with React 18, React Router DOM 6, Vite 5, and Tailwind CSS.

### Added

#### Public experience

- Responsive landing page with feature highlights and previews of the three newest local posts.
- Registration and login flows with field validation and clear error feedback.
- Built-in demonstration Admin account:
  - Username: `admin`
  - Password: `admin`
- Public navigation that adapts to the current authentication state.

#### Blog experience

- Authenticated blog listing sorted by newest post first.
- Plain-text post creation, reading, editing, and deletion.
- Preserved line breaks in post content.
- Post ownership controls that allow Users to modify their own posts.
- Administrative controls that allow Admins to modify every post.
- Empty, loading, not-found, cancellation, and storage-error states.

#### Administration

- Admin dashboard with local post and account statistics.
- Management controls for the five newest posts.
- Local account creation with User and Admin role selection.
- Local account deletion with confirmation.
- Protection against deleting the built-in Admin or the currently signed-in account.

#### Route coverage

- `/` — public landing page.
- `/login` — authentication.
- `/register` — account registration.
- `/blogs` — protected blog listing.
- `/blog/:id` — protected post reader.
- `/write` — protected post editor for new articles.
- `/edit/:id` — protected post editor for existing articles.
- `/admin` — Admin-only dashboard.
- `/users` — Admin-only user management.
- Unknown routes redirect to `/`.
- Guests attempting to access protected routes are redirected to `/login`.
- Authenticated Users attempting to access Admin-only routes are redirected to `/blogs`.

#### Browser-local persistence

- Posts, users, and sessions are stored in `localStorage`.
- Stored collections and sessions are validated before use.
- Malformed or unavailable browser storage fails safely.
- Storage quota and availability failures produce user-facing feedback.
- No runtime environment variables, backend service, database, or external API are required.
- Credentials are stored as plain text for local demonstration purposes and must not be reused elsewhere.

#### Accessibility baseline

- Semantic landmarks, headings, articles, tables, labels, and navigation.
- Keyboard-focus indicators for interactive controls.
- Accessible names for icon-only and contextual actions.
- Form validation linked through `aria-describedby` and `aria-invalid`.
- Status and alert announcements for loading, success, and error feedback.
- Reduced-motion support for decorative animation.
- Responsive navigation, forms, cards, tables, and content layouts.

#### Tests

- Routing and navigation-shell coverage.
- Protected-route and role-authorization coverage.
- Registration, login, and public discovery flows.
- Blog listing, reading, creation, editing, and deletion flows.
- Admin dashboard and account-management flows.
- Authentication and browser-storage adapter coverage.
- Happy-path, validation, malformed-data, authorization, cancellation, quota, and unavailable-storage scenarios.
- React behavior tests use Vitest, jsdom, and Testing Library.

#### Local setup

```sh
npm install
npm run dev
```

Additional commands:

```sh
npm run build
npm run preview
npm run test
npm run lint
```

#### Static deployment

- Production output is generated with `npm run build`.
- The generated `dist` directory is compatible with static hosting.
- Client-side route fallback is configured for Vercel through `vercel.json`.
- Other static hosts must rewrite unknown application paths to `index.html`.

### User Stories

- SCRUM-1144
- SCRUM-1145
- SCRUM-1146