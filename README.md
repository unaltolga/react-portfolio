# Portfolio

My personal portfolio site. Built with React, React Router and Vite. Since Assignment 3 the
content comes from my backend API (Express and MongoDB), and an admin dashboard adds, edits and
deletes it. Since Assignment 4 the admin dashboard needs a signed in user, and Cypress tests
cover sign up, sign in, adding and editing a project, and sign out.

- Live site: https://react-portfolio-tau-fawn-59.vercel.app
- Repository: https://github.com/unaltolga/react-portfolio
- Backend repository: https://github.com/unaltolga/portfolio-backend
- Live backend: https://portfolio-backend-sand-three.vercel.app

## Running it

Needs Node.js 18 or newer.

```bash
npm install
npm run dev
```

Dev server runs on http://localhost:5173.

The site talks to the live backend by default. To use another one (for example a backend
running on your own machine), create a `.env.local` file:

```bash
VITE_API_URL=http://localhost:3000
```

```bash
npm run build     # production build into dist/
npm run preview   # serve the build locally
npm run lint      # eslint over src/
npm run cy:run    # Cypress end-to-end tests (needs npm run dev and the backend running)
npm run cy:open   # the same tests in the Cypress window
```

## Pages

| Page | Route | What is on it |
|---|---|---|
| Home | `/` | Intro, mission statement, links to the other pages, featured project |
| About | `/about` | Name, photo, short intro, strengths, experience timeline, resume link |
| Projects | `/projects` | Projects with an image, description, role and completion date |
| Services | `/services` | Services with an image, description and deliverables |
| References | `/references` | Testimonials with name, position and company |
| Contact | `/contact` | Contact details and a message form |
| Sign in | `/signin` | Sign in form (link to sign up under it) |
| Sign up | `/signup` | Form to create an account |
| Admin | `/admin` | Dashboard with links to manage every model (signed in users only) |

Projects, Services, References and the featured project on Home are loaded from the database
through the backend. They show a loading message, an error message with a retry button, or an
empty message when there is nothing to show.

Anything else shows the 404 page.

## Admin dashboard (Assignment 3)

| Rubric item | Where it is |
|---|---|
| Admin dashboard linking to the pages | `/admin`, plus the Admin link in the navigation bar |
| Forms to add and edit | `/admin/<model>/new` and `/admin/<model>/<id>/edit` |
| Pages to list and delete | `/admin/<model>` (table with Edit and Delete) |
| State management | `useReducer` for the form values, `useState` for errors, loading and saving |
| Backend CRUD | `src/api/client.js`: GET, POST, PUT and DELETE on `/api/<model>` |

`<model>` is `projects`, `services`, `references` or `users`.

- The form fields match the Mongoose models of the backend. They are described once in
  `src/admin/resources.js`, which the list and form pages read.
- Forms check required fields, the email format and the password length before sending.
  Errors from the backend (for example an invalid id) are shown on the page.
- Delete asks for confirmation inside the row. After a delete the list is loaded again from the
  database.
- The backend never sends passwords back, so the user edit form starts with an empty password
  field. Leaving it empty keeps the current password.
- Dates are stored in UTC and shown in UTC, so March 2026 stays March 2026 in Toronto.

## Authentication (Assignment 4)

| Rubric item | Where it is |
|---|---|
| Sign up form | `/signup`, `src/pages/auth/SignUp.jsx`: sends `POST /api/users` |
| Sign in form, token stored | `/signin`, `src/pages/auth/SignIn.jsx` and `src/auth/AuthContext.jsx`: sends `POST /auth/signin`, keeps the token in `localStorage` (`src/auth/session.js`) |
| Admin Dashboard protected | The Admin link only shows when signed in (`Navbar.jsx`). Every `/admin` route is wrapped in `RequireAuth` (`src/auth/RequireAuth.jsx`), which sends signed out visitors to `/signin` and back after signing in |
| Token in the request headers | `src/api/client.js` adds `Authorization: Bearer <token>` to every POST, PUT and DELETE |
| Public lists from the backend | Projects, Services, References and Home read `/api/<model>`; there is no static data |
| Sign out | The Sign out button in the navigation bar deletes the token |

- The token stays valid for one day. An expired token counts as signed out, and if the backend
  answers 401 the site signs out and asks the user to sign in again.
- The backend stores only a bcrypt hash of each password.

## Automated tests (Assignment 4)

Cypress end-to-end tests are in `cypress/e2e`:

| File | What it checks |
|---|---|
| `1-sign-up.cy.js` | Empty form errors, creating an account, the same email twice |
| `2-sign-in.cy.js` | Admin closed before sign in, wrong password, sign in stores the token and opens the dashboard |
| `3-add-project.cy.js` | Adding a project; it shows in the admin list and on the Projects page |
| `4-edit-project.cy.js` | Editing the title and description of a project |
| `5-sign-out.cy.js` | Sign out removes the token and closes the admin area again |

Every test makes its own `zz-test-...@example.com` user and "ZZ TEST" project and deletes them at
the end, because the local and the live site share one database. To run them against the live
site:

```bash
CYPRESS_BASE_URL=https://react-portfolio-tau-fawn-59.vercel.app \
CYPRESS_apiUrl=https://portfolio-backend-sand-three.vercel.app npx cypress run
```

## Performance (Assignment 4)

Lighthouse (mobile, Performance) on the live Projects page, before and after the changes:

| | Before | After |
|---|---|---|
| Performance score | 71 | 98 |
| First Contentful Paint | 2.5 s | 1.4 s |
| Largest Contentful Paint | 3.5 s | 2.2 s |
| Total Blocking Time | 610 ms | 0 ms |
| Cumulative Layout Shift | 0 | 0 |

The report for the final version is in the submission as a PDF. What changed:

- **Render-blocking font CSS from Google Fonts.** The Manrope font is now bundled with the site
  (`@fontsource/manrope`, Latin letters only), so no outside stylesheet blocks the first paint.
- **Large images.** The project photos were 1200 px JPEGs of 125 to 150 KB. `scripts/make-webp.py`
  makes 480 px and 800 px WebP copies (12 to 27 KB). The Projects page picks one with `srcset`,
  loads the first image first (`fetchpriority="high"`) and the rest lazily, and sets width and
  height so the layout does not jump.
- **Late connection to the backend.** `index.html` opens the connection with `preconnect` while
  the JavaScript loads.
- **Unused JavaScript.** The admin and account pages are loaded only when opened
  (`React.lazy`), so visitors of the public pages download less code.
- Lists are kept in memory (`useList`), so going back to a page shows it at once and refreshes it
  in the background.
- **Layout shift.** Once the font no longer blocked the first paint, the page showed up before
  the projects arrived and the footer jumped down when they did (CLS 0.37). Grey placeholder
  cards of about the same size now hold the space while the list loads (CLS back to 0).

## Folder structure

```
src/
  admin/        Fields, columns and validation of the four models
  api/          client.js: requests to the backend
  auth/         session.js (token storage), AuthContext, RequireAuth
  components/   Navbar, Footer, Layout, ErrorBoundary, LoadStatus, FormField
  hooks/        useList: loads a list from the backend
  pages/        One file per page, plus NotFound
  pages/admin/  Dashboard, ResourceList, ResourceForm
  pages/auth/   SignIn, SignUp
  utils/        Date formatting, WebP image paths
  styles/       global.css
  App.jsx       Routes
  main.jsx      Entry point
public/
  images/       Photos used on the pages, with WebP copies
cypress/
  e2e/          End-to-end tests
  support/      Shared test commands
scripts/
  make-webp.py  Makes the WebP copies of the images
  resume/       The PDF linked from the About page
  logo.svg      Logo, also used as the favicon
```

## The contact form

The form has no backend yet. It validates the fields in the browser, and when everything is
valid it sends the user back to the home page with the values attached to the route state.
The home page then shows those values back to them.

## Error handling

- `ErrorBoundary` catches rendering errors and shows a "try again" panel instead of a blank page.
- The `*` route renders a 404 page for any unknown address.
- Form errors show under each field, with a thicker border as well as a colour change.

## Still to do

- Replace the placeholder projects and references with real ones.
- Swap the resume PDF in `public/resume/` for the real one.

## Deploying

Single-page app, so the host has to return `index.html` for every path. Otherwise opening
`/projects` directly gives a 404. `vercel.json` and `public/_redirects` handle that.

On Vercel: import the repo, Vite preset, build command `npm run build`, output directory `dist`.
`vercel.json` also sets the install command to skip the Cypress app download, which the build
does not need.

## CI/CD

- **CI:** `.github/workflows/ci.yml` runs on every push and pull request: lint and build, then
  the Cypress tests against the built site and the live backend.
- **CD:** Vercel is connected to the GitHub repository and deploys every push to `main`.
