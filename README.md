# WriteSpace

WriteSpace is a browser-local blog for discovering, writing, and managing plain-text posts. It is built with React 18, React Router DOM 6, Vite 5, and Tailwind CSS.

The application has no backend, database, external API, runtime secrets, or required environment variables. Accounts, posts, and the active session are stored in the current browser origin using `localStorage`.

> **Local demonstration only:** credentials are stored as plain text. Do not enter real passwords, personal information, confidential material, or production data.

## Project scope

### Epic

Deliver a self-contained local blogging experience where visitors can discover the product, create a local account, authenticate, publish and manage posts, and administer local content and accounts according to role.

### Conceptual story mapping

The supplied work is organized into one epic and four conceptual product stories:

1. **Public discovery and onboarding**
   - Present the WriteSpace landing page and feature overview.
   - Preview the three newest local posts.
   - Support local registration and login.
   - Provide a built-in demonstration Admin account.

2. **Authenticated writing and reading**
   - List posts newest first.
   - Create and read plain-text posts.
   - Preserve line breaks in article content.
   - Show clear empty, loading, and not-found states.

3. **Ownership and content management**
   - Allow Users to edit and delete their own posts.
   - Prevent Users from modifying posts owned by another account.
   - Allow Admins to edit and delete every post.
   - Confirm destructive actions and report persistence failures.

4. **Local administration and delivery**
   - Show local post and account statistics.
   - Manage the five newest posts from the Admin dashboard.
   - Create User or Admin accounts and delete eligible accounts.
   - Protect the built-in Admin and current account from deletion.
   - Support local builds and optional static deployment with SPA fallback.

### Scrum traceability

| Supplied story | Scope covered |
| --- | --- |
| `SCRUM-1144` | Public experience, local authentication, navigation, and protected-route behavior |
| `SCRUM-1145` | Blog discovery, reading, creation, editing, deletion, ownership, and persistence |
| `SCRUM-1146` | Admin dashboard, account management, role authorization, and operational delivery |
| Conceptual story 4 | Cross-cutting administration and delivery concerns assembled from the supplied stories |

The conceptual stories explain the implemented product scope; they do not introduce additional Scrum identifiers.

## Features

### Public experience

- Responsive landing page with feature highlights.
- Preview of up to three newest posts stored in the browser.
- Registration and login with validation and accessible feedback.
- Navigation that adapts to the current authentication state.
- Built-in demonstration Admin:
  - Username: `admin`
  - Password: `admin`

### Blog experience

- Protected blog list sorted newest first.
- Plain-text post creation and editing.
- Full post reading with preserved line breaks.
- Ownership-aware edit and delete controls.
- Admin access to modify all posts.
- Confirmation before destructive actions.
- Empty, loading, missing-post, cancellation, authorization, and storage-error states.

### Administration

- Dashboard totals for posts, accounts, Admins, and User accounts.
- Management controls for the five newest posts.
- Local account creation with User or Admin role selection.
- Local account deletion with confirmation.
- Protection for the built-in Admin and currently signed-in account.

### Browser-local persistence

- Validated post, user, and session records.
- Safe fallback when stored JSON is malformed or inaccessible.
- User-facing feedback for unavailable or full browser storage.
- No network service or server-side persistence.

## Tech stack

- JavaScript using ES modules
- JSX
- React 18
- React DOM 18
- React Router DOM 6
- Vite 5
- Tailwind CSS 3
- PostCSS and Autoprefixer
- Vitest
- jsdom
- Testing Library
- ESLint

## Requirements

- Node.js 18 or newer
- npm
- A modern browser with JavaScript and `localStorage` enabled

## Local setup

Install dependencies:

```sh
npm install
```

Start the development server:

```sh
npm run dev
```

Open the URL printed by Vite, typically:

```text
http://localhost:5173
```

No `.env` file is required. `.env.example` documents that the application has no runtime environment variables.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized static build in `dist/` |
| `npm run preview` | Preview the current production build locally |
| `npm run test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run lint` | Run ESLint with warnings treated as failures |

Recommended verification sequence:

```sh
npm install
npm run lint
npm run test
npm run build
npm run preview
```

For reproducible CI installation from the lockfile, use `npm ci` instead of `npm install`.

## Usage

### Sign in as the demonstration Admin

1. Open `/login`.
2. Enter `admin` as the username.
3. Enter `admin` as the password.
4. Select **Sign in**.
5. Use the dashboard to review statistics, manage recent posts, or open account management.

### Register a User

1. Open `/register`.
2. Enter a display name, username, password, and matching password confirmation.
3. Select **Create account**.
4. The account and session are saved locally before the application opens `/blogs`.

Usernames:

- Must contain 3–32 characters.
- May use letters, numbers, underscores, and hyphens.
- Are matched case-insensitively for uniqueness and login.
- Cannot conflict with the reserved `admin` username.

Passwords:

- Must contain at least four characters.
- Are compared exactly.
- Are stored as plain text for this local demonstration.

### Create and manage posts

1. Sign in.
2. Open `/write` or select **Write a post**.
3. Enter a title and plain-text content.
4. Select **Publish post**.
5. Open an owned post to edit or delete it.

A User can modify only posts whose `authorId` matches the current session. An Admin can modify every valid post.

### Manage accounts

1. Sign in with an Admin account.
2. Open `/users`.
3. Create a local User or Admin account.
4. Delete eligible accounts after confirmation.

The built-in Admin cannot be deleted. The currently signed-in account cannot delete itself.

## Route contract

The router is owned by `src/App.jsx` and uses `BrowserRouter`.

| Route | Access | Behavior |
| --- | --- | --- |
| `/` | Public | Landing page and newest local post previews |
| `/login` | Public | Login form; authenticated accounts are redirected to their role destination |
| `/register` | Public | User registration; authenticated accounts are redirected |
| `/blogs` | Authenticated | Newest-first blog listing |
| `/blog/:id` | Authenticated | Full post reader or post-not-found state |
| `/write` | Authenticated | New-post editor |
| `/edit/:id` | Authenticated owner or Admin | Existing-post editor |
| `/admin` | Admin only | Administration dashboard |
| `/users` | Admin only | Local account management |
| Any unknown path | Public redirect | Redirects to `/` |

Authorization behavior:

- Guests requesting protected routes are redirected to `/login`.
- The requested location is retained in router state by the protected-route boundary.
- Authenticated Users requesting Admin-only routes are redirected to `/blogs`.
- Unauthorized post edits are redirected to `/blogs`.
- Authenticated Users are redirected away from `/login` and `/register` to `/blogs`.
- Authenticated Admins are redirected away from `/login` and `/register` to `/admin`.

## Storage contract

WriteSpace uses these `localStorage` keys:

| Key | Value |
| --- | --- |
| `writespace_posts` | JSON array of post records |
| `writespace_users` | JSON array of locally created user records |
| `writespace_session` | JSON object for the active session |

### Post record

```js
{
  id: 'unique-post-id',
  title: 'Post title',
  content: 'Plain-text post content',
  createdAt: '2026-08-18T10:30:00.000Z',
  authorId: 'user-id',
  authorName: 'Display Name',
}
```

Post constraints include:

- Unique, non-empty IDs.
- Non-empty titles of at most 160 characters.
- Non-empty content of at most 20,000 characters.
- Parseable creation timestamps.
- Non-empty author identifiers and display names.

### Stored user record

```js
{
  id: 'unique-user-id',
  displayName: 'Display Name',
  username: 'local_username',
  password: 'plain-text-demo-password',
  role: 'user',
  createdAt: '2026-08-18T09:00:00.000Z',
}
```

The `role` value is either `user` or `admin`. IDs and case-insensitive usernames must be unique within the stored collection.

The built-in Admin is defined in application code and is not required in `writespace_users`.

### Session record

```js
{
  userId: 'user-id',
  username: 'local_username',
  displayName: 'Display Name',
  role: 'user',
}
```

### Validation and failure behavior

- Collections are validated as complete units before use.
- Missing collections resolve to empty arrays.
- Malformed JSON, invalid record shapes, duplicate identifiers, and unavailable reads fail safely.
- Invalid collections are not partially loaded.
- Invalid writes are rejected without intentionally replacing valid stored data.
- Quota and availability failures return structured storage errors to the UI.
- Session values are validated before a route treats the visitor as authenticated.

Browser-local storage has important operational consequences:

- Data belongs to one browser profile and origin.
- Different ports, domains, protocols, browsers, or profiles have separate data.
- Data does not synchronize between devices.
- Clearing site data removes accounts, posts, and sessions.
- Private-browsing restrictions may prevent or shorten persistence.
- Deploying new static assets does not back up or restore browser data.

## Project structure

```text
.
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Avatar.jsx
│   │   ├── BlogCard.jsx
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── PublicNavbar.jsx
│   │   ├── StatCard.jsx
│   │   └── UserRow.jsx
│   ├── pages/
│   │   ├── AdminDashboard.jsx
│   │   ├── Home.jsx
│   │   ├── LandingPage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── ReadBlog.jsx
│   │   ├── RegisterPage.jsx
│   │   ├── UserManagement.jsx
│   │   └── WriteBlog.jsx
│   ├── test/
│   │   └── setup.js
│   ├── utils/
│   │   ├── auth.js
│   │   ├── constants.js
│   │   └── storage.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── CHANGELOG.md
├── DEPLOYMENT.md
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json
├── vite.config.js
└── vitest.config.js
```

Tests are colocated with the application areas they cover.

## Testing

Run the complete suite:

```sh
npm run test
```

Run tests interactively:

```sh
npm run test:watch
```

The suite uses Vitest, jsdom, and Testing Library. It covers:

- Application routing and navigation shells.
- Guest, User, and Admin route protection.
- Registration and login behavior.
- Public post discovery.
- Blog listing, reading, creation, editing, and deletion.
- Ownership and Admin authorization.
- Admin statistics and recent-post management.
- Account creation and deletion protections.
- Storage validation and malformed-data handling.
- Storage quota and availability failures.
- Cancellation, empty, and not-found states.

Tests do not require a backend, database, external credentials, or network access. Browser storage is cleared between scenarios to prevent state leakage.

## Accessibility

The interface includes an accessibility baseline designed around semantic HTML and keyboard operation:

- Semantic navigation, landmarks, headings, articles, forms, tables, lists, and time elements.
- Visible keyboard focus indicators.
- Accessible labels for forms, contextual links, and icon actions.
- `aria-invalid` and `aria-describedby` relationships for validation.
- Status and alert announcements for loading, success, and error feedback.
- Accessible confirmation context for destructive controls.
- Responsive layouts for mobile and desktop use.
- Reduced-motion handling for decorative animation.
- Plain-text content rendering that preserves author-entered line breaks.

Accessibility should continue to be verified with keyboard-only navigation, browser zoom, automated tooling, and representative screen readers when features change.

## Fake-PII and demonstration-data policy

Only fictional, non-sensitive data may be entered into WriteSpace.

Allowed examples:

- Invented display names such as `Jane Demo`.
- Synthetic usernames such as `local_writer`.
- Placeholder article content.
- Temporary passwords created solely for this demonstration.

Do not enter:

- Real names when they identify a person.
- Personal email addresses, phone numbers, postal addresses, or account numbers.
- Government, employee, student, patient, or customer identifiers.
- Real authentication credentials or passwords reused elsewhere.
- Confidential business information.
- Health, financial, legal, biometric, or other sensitive data.
- Production content that requires retention, access control, audit, or recovery.

Fixtures, screenshots, tests, bug reports, and demonstrations must also use fake data. If real or sensitive information is entered accidentally, clear the site data for the affected origin and treat any copied screenshots or logs according to the applicable incident-handling process.

## Security limitations

WriteSpace is intentionally an insecure local demonstration and must not be treated as a production authentication or content-management system.

Known limitations include:

- Passwords are stored in plain text.
- The built-in Admin credentials are public and hard-coded.
- Authorization is enforced entirely in client-side JavaScript.
- A visitor with browser developer tools can inspect or modify local records.
- `localStorage` provides no encryption, secure isolation, audit trail, backup, or recovery.
- There is no server-side identity verification or session invalidation.
- There is no protection against a malicious script executing in the same origin.
- Deleted or cleared data cannot be restored by the application.
- Static deployment does not make stored content private or secure.

Do not use this project for real users, production credentials, regulated data, sensitive material, or any workflow requiring reliable security or persistence.

## Production build and static delivery

Create the static output:

```sh
npm run build
```

Vite writes generated assets to `dist/`. The directory is ignored by Git and should be generated during delivery.

Preview it locally:

```sh
npm run preview
```

The preview URL is typically:

```text
http://localhost:4173
```

### Optional Vercel deployment

The included `vercel.json` rewrites application paths to `index.html` so React Router can handle direct navigation and refreshes.

Recommended settings:

- Framework preset: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none

### Other static hosts

Any other static host must provide an equivalent single-page application fallback:

- Serve physical static assets normally.
- Serve `index.html` when an application path does not match a physical file.
- Do not redirect every asset request to HTML.

Verify direct navigation and refresh behavior for routes such as `/blogs`, `/write`, `/admin`, and `/users`.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the full delivery and rollback checklist.

## CI/CD

A minimal validation pipeline should run:

```sh
npm ci
npm run lint
npm run test
npm run build
```

Treat installation, lint, test, and build failures as blocking. Publish `dist/` only after all checks pass.

Use Node.js 18 or newer, do not inject runtime secrets, and run each pipeline in an isolated workspace.

## Contributing and maintenance notes

When changing the application:

- Keep routing ownership in `src/App.jsx`.
- Keep `src/main.jsx` limited to rendering the application.
- Preserve the storage schemas or provide an explicit compatibility strategy.
- Validate all browser-stored data before use.
- Maintain User ownership and Admin authorization checks at the point of mutation.
- Preserve user-entered form content when persistence fails.
- Add behavior-focused tests for happy paths and failure cases.
- Use Tailwind utility classes for component styling.
- Avoid adding runtime environment variables or network dependencies without revisiting the architecture and security model.
- Update `CHANGELOG.md`, `DEPLOYMENT.md`, and this README when contracts or delivery steps change.

## License

**Private — All rights reserved.**

This repository and its contents are proprietary and are not licensed for public use, copying, modification, redistribution, sublicensing, or commercial exploitation. Access to the source code does not grant permission to use it beyond explicitly authorized private development, review, testing, or operation.