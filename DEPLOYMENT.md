# Deployment and Delivery

WriteSpace is a browser-local React application. Local development and local production preview are the canonical delivery model. The application can also be deployed to a static host that supports single-page application route fallback.

## Requirements

- Node.js 18 or newer
- npm
- A modern browser with JavaScript and `localStorage` enabled

## Local development

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

Open the URL printed by Vite, typically `http://localhost:5173`.

The development server supports client-side routes such as `/blogs`, `/write`, and `/admin`. Application data is stored in the browser profile and origin used to open WriteSpace.

The built-in demonstration Admin account is:

- Username: `admin`
- Password: `admin`

## Production build

Create the optimized static build:

```sh
npm run build
```

Vite writes the production output to `dist/`. The directory contains static HTML, JavaScript, CSS, and generated assets. No server application is produced.

Do not commit `dist/`; generate it during delivery.

## Local production preview

Preview the generated build with Vite:

```sh
npm run preview
```

Open the URL printed by Vite, typically `http://localhost:4173`.

Run `npm run build` again before previewing whenever source files change. The preview server is intended for local verification, not as a production web server.

## Runtime architecture

WriteSpace requires no runtime environment variables, secrets, backend service, database, or external API.

Posts, accounts, and the current session are stored in browser `localStorage`. As a result:

- Data is local to a specific browser profile and deployment origin.
- Data does not automatically synchronize between devices or browsers.
- Clearing site data removes stored posts, accounts, and sessions.
- Changing the deployment origin creates a separate local data space.
- Browser storage restrictions or quota limits can prevent persistence.
- Credentials are stored as plain text for demonstration purposes and must not be reused elsewhere.

The `.env.example` file documents that no runtime configuration is required. Adding environment variables is not part of the standard deployment process.

## Optional Vercel deployment

The repository includes `vercel.json`, which rewrites unknown paths to `index.html` so React Router can handle direct navigation and browser refreshes.

To deploy with Vercel:

1. Import the repository into Vercel.
2. Select the Vite framework preset if it is not detected automatically.
3. Use the build command:

   ```sh
   npm run build
   ```

4. Use `dist` as the output directory.
5. Do not configure environment variables.
6. Deploy and verify both the root page and direct client-side routes.

The included rewrite configuration is:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

For another static host, configure an equivalent fallback that serves `index.html` for application routes that do not match a physical asset. Static assets must continue to be served normally.

## Verification checklist

Before delivery, run:

```sh
npm install
npm run lint
npm run test
npm run build
npm run preview
```

Verify the following in the preview or deployed application:

1. `/` renders the public landing page.
2. `/login` accepts the built-in Admin credentials.
3. `/register` can create a local User account.
4. Guests opening protected routes are redirected to `/login`.
5. Authenticated Users can create, read, edit, and delete their own posts.
6. Admins can open `/admin` and `/users`.
7. Refreshing a client-side route does not produce a host-level 404.
8. Posts and sessions persist after a page refresh.
9. Browser console and network panels show no unexpected errors or failed asset requests.
10. Layouts and navigation remain usable on mobile and desktop viewports.

Use a fresh browser profile or clear site data when a clean verification state is required.

## CI/CD

A CI/CD pipeline should install the locked dependencies, lint the source, run the tests, and build the static output:

```sh
npm ci
npm run lint
npm run test
npm run build
```

Publish `dist/` only after every command succeeds.

Recommended pipeline settings:

- Use Node.js 18 or newer.
- Run from the repository root.
- Do not inject secrets or runtime environment variables.
- Preserve the static host SPA fallback configuration.
- Treat lint, test, or build failures as blocking.
- Do not rely on browser-local data created in another job or environment.

Tests use Vitest and jsdom. They do not require a database, backend service, network access, or external credentials. Each CI run should use an isolated workspace so generated output and dependency state do not leak between builds.

## Rollback

Rollback consists of redeploying a previously successful `dist/` artifact or rebuilding a known-good source revision.

Because application data is stored in each visitor's browser rather than in the deployment artifact, replacing the static files does not directly migrate, back up, or restore local posts and accounts. Keep storage schema compatibility in mind when delivering future versions.