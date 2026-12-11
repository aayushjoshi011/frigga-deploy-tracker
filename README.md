# Deploy Tracker

A MERN-stack dashboard where DevOps teams register services, log deployments, open and resolve incidents, and see the health of everything at a glance.

Built for the Frigga Cloud Labs Software Developer Intern technical assessment.

## Features

- **Accounts:** register and log in with email and password. Passwords are hashed, sessions use JWT. Every user only sees their own data.
- **Services:** add services (name, environment, repo URL, health URL), change their status (healthy, degraded, down), delete them.
- **Deployments:** log a deployment per service with a version, a result (success, failed, rolled back) and notes.
- **Incidents:** open incidents with a severity (low, medium, high, critical) and mark them resolved.
- **Dashboard:** service status counts, deployment success rate, open incidents and the most recent deployments.
- **Session behaviour:** while logged in, the browser Back/Forward buttons keep you on the current page; logging out returns you to the login page.

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React (Vite), React Router, plain CSS |
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas via Mongoose |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |

## Architecture

```
React app (client/)  --/api-->  Express API (server/)  -->  MongoDB Atlas
 pages, auth context           routes -> controllers        User, Service,
 fetch wrapper (api.js)        JWT auth middleware          Deployment, Incident
```

- The React dev server proxies `/api` to the Express server (see `client/vite.config.js`), so the browser never deals with CORS or hard-coded ports.
- `server/src/middleware/auth.js` checks the JWT on every protected route. `loadService.js` loads a service only if it belongs to the logged-in user, which is what keeps one user's data away from another.
- Deleting a service also deletes its deployments and incidents.

Main API routes (all except auth need a `Bearer` token):

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register`, `/api/auth/login` | create account, log in |
| GET | `/api/auth/me` | current user |
| GET/POST | `/api/services` | list, create |
| GET/PUT/DELETE | `/api/services/:id` | read, update, delete |
| GET/POST | `/api/services/:id/deployments` | list, log deployments |
| GET/POST | `/api/services/:id/incidents` | list, open incidents |
| PATCH | `/api/incidents/:id/resolve` | resolve an incident |
| GET | `/api/dashboard/summary` | dashboard numbers |

## Setup

You need Node.js and a free MongoDB Atlas cluster.

1. Clone the repo and install dependencies:
   ```
   cd server && npm install
   cd ../client && npm install
   ```
2. Create `server/.env` (copy `server/.env.example`) and fill in:
   ```
   MONGO_URI=your Atlas connection string, ending in /deploytracker
   JWT_SECRET=any long random string
   PORT=5001
   ```
   Port 5001 is used because macOS AirPlay Receiver occupies port 5000.
3. Make sure your IP address is allowed in Atlas under Network Access.

## Run

Use two terminals:

```
cd server && npm run dev     # API on http://localhost:5001
cd client && npm run dev     # app on http://localhost:5173
```

Open http://localhost:5173, create an account, add a service, log a deployment and open an incident.

## Tests

Backend auth tests use Jest and Supertest against a **separate** test database. Add this to `server/.env` (same cluster, different database name, never your real one):

```
MONGO_URI_TEST=mongodb+srv://...your cluster.../deploytracker_test?retryWrites=true&w=majority
```

Then run:

```
cd server && npm test
```

The test setup refuses to run if `MONGO_URI_TEST` is missing or equal to `MONGO_URI`.

## Screenshots

Screenshots show the real frontend from this repository, rendered with **sample data** (no real accounts or services).

**Login**

![Login page](screenshots/login.png)

**Dashboard**

![Dashboard](screenshots/dashboard.png)

**Services list**

![Services list](screenshots/services.png)

**Service detail (deployments and incidents)**

![Service detail](screenshots/service-detail.png)

**Delete confirmation modal**

![Delete confirmation](screenshots/delete-confirm.png)

## How I used AI (honest account)

I used AI tools on this project, and I want to be clear about what was whose work.

- **Claude (Anthropic)** generated the first version of the backend (Express routes, models, controllers, auth middleware) and the React frontend, and added the `// INTERVIEW:` study comments in the code. I did not write that first version myself.
- **What I did myself:** chose the project idea, created the MongoDB Atlas cluster and database user, configured `.env` (connection string, JWT secret, port), found and fixed the port 5000 / AirPlay conflict, ran the server and the app, tested the endpoints and the pages by hand, read through the code to understand it, and made the changes listed below with Code0.
- **Code0 (Frigga's VS Code extension)** was used for the tasks in the next section.

## Code0 experience

For each task: what I asked, how it helped, what I checked myself, and the outcome.

### 1. Form validation on the login and register page

- **Asked:** add client-side validation to `client/src/pages/AuthPage.jsx`: reject an invalid email and a password under 8 characters before calling the API.
- **How it helped:** it added an email pattern check and a password length check inside `submit`, raised the input `minLength` from 6 to 8, and added `noValidate` to the form so its own messages show instead of the browser's pop-ups. It also pointed out that the `navigate('/', { replace: true })` change was already in my working tree and left it alone.
- **What I verified myself:** I ran the app and tried a bad email, a short password and a valid account. At first a 6-character password seemed to be accepted; that was my browser showing old code, and after a hard refresh the error appeared.
- **Outcome:** the form now shows "Please enter a valid email address." and "Password must be at least 8 characters." and invalid input never reaches the server. Known gap: the backend in `authController.js` still checks for 6 characters, so the two should be aligned.

### 2. Loading and empty states on the Services page

- **Asked:** on the Services page (`client/src/pages/Services.jsx`), add a loading spinner while the services load, and a friendly empty-state message with an arrow pointing at the add form when there are no services, without adding any new libraries.
- **How it helped:** it used the fact that `services` is `null` until the first API response to show a spinner with "Loading services…", and added an empty state with a bobbing "↑" arrow and "No services yet" when the list comes back empty. The spinner and empty-state styling is plain CSS in `index.css` (a rotating bordered circle and a small animation), so no new dependency was added.
- **What I verified myself:** I ran the app and slowed the network in the browser dev tools (Network tab, Slow 4G), then reopened the Services page and saw the spinning circle with "Loading services…" before the list appeared.
- **Outcome:** the Services page now shows a clear loading state and a helpful empty state instead of plain text.

### 3. Filter services by environment

- **Asked:** add a dropdown above the services list in `client/src/pages/Services.jsx` to filter by environment (All, development, staging, production), filtering in the browser without calling the API again, with a message when nothing matches.
- **How it helped:** it added an `envFilter` state value and a `shown` list derived from the `services` array already in memory, so changing the dropdown makes no API call. "All" is the default. It shows "No services match this filter." when the filter leaves nothing, and hides the dropdown when the account has no services at all (the "No services yet" message covers that case). It reused the page's existing label styling and added no new CSS.
- **What I verified myself:** I added services in each environment (development, staging, production) and tried every dropdown option, checking that only the matching services showed and that "All" brought them all back. I picked an environment with no services and saw the "No services match this filter." message. In the browser's Network tab I checked that changing the dropdown sends no new request, which confirms the filtering happens in the browser.
- **Outcome:** the environment filter works as intended for all options and the empty-filter message appears. A small limitation: the dropdown uses the page's existing styling, so it looks plain.

### 4. Auth endpoint tests

- **Asked:** add Jest and Supertest tests for `POST /api/auth/register` and `POST /api/auth/login` covering success, duplicate email, wrong password and missing fields, using a separate test database through a `MONGO_URI_TEST` variable and never the real one, plus an `npm test` script.
- **How it helped:** it proposed a plan first, which I approved. It split the Express setup into `server/src/app.js` (importable by tests) and left only startup in `index.js`, installed Jest and Supertest as dev dependencies, and wrote `tests/setup.js` with a safety guard that stops the run if `MONGO_URI_TEST` is missing or equal to the real `MONGO_URI`, and clears only the test database's users before each test. It then wrote 9 tests in `tests/auth.test.js`. It also corrected itself on a detail: the setup file had to be registered as `setupFilesAfterEnv`, not `setupFiles`, because it uses Jest's `beforeAll`/`afterAll` hooks.
- **What I verified myself:** my first `npm test` stopped at the safety guard because I had not added `MONGO_URI_TEST` to `server/.env`, which showed the guard works. After adding a separate `deploytracker_test` database URI, `npm test` ran all 9 tests and all passed.
- **Outcome:** 9 of 9 tests pass (register: success, duplicate email, three missing-field cases; login: success, wrong password, two missing-field cases). Known gap: the server's password rule is still 6 characters while the frontend requires 8.

### 5. Delete confirmation modal

- **Asked:** on the service detail page, replace the browser's `window.confirm` with a small confirmation modal that names the service, warns that its deployments and incidents are deleted too, has a visible Cancel button and a red Delete button, closes on Escape, and deletes nothing until Delete is clicked.
- **How it helped:** it created `client/src/components/ConfirmModal.jsx` (Escape handler, Cancel focused first with `autoFocus` so pressing Enter by accident cannot delete), changed `ServiceDetail.jsx` so the Delete button only opens the modal and the delete request runs only from the modal's red button, removed the `window.confirm` line, and added plain CSS for the backdrop, dialog and buttons in `index.css`. No new libraries.
- **What I verified myself:** I opened a service and clicked Delete to see the modal with the service name. I clicked Cancel and pressed Escape, and the service stayed both times. Then I clicked the red Delete button, which returned me to the services list with that service gone.
- **Outcome:** the modal works as intended, and Code0 also reported that `npm run build` in `client/` passes. Deleting a service now needs an explicit click on the modal's red Delete button, with Cancel and Escape as safe exits.

## What I would improve next

- Align backend password rules with the frontend and add rate limiting on login.
- Add pagination and search for services.
- Add automated tests for the services, deployments and incidents routes.
- Deploy the backend (Render) and frontend (Vercel).
