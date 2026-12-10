# Deploy Tracker - Frigga Cloud MERN Assessment

Deadline: Sat 13 Dec 2026, ~10:50 AM IST (72h from email at 10:51 AM IST, 10 Dec).

## What it is
A dashboard to register services, log deployments and incidents, and see
status plus a timeline. Built for DevOps teams (fits Frigga's domain).

## Core features (keep small, polish them)
1. Auth: register / login (JWT, bcrypt)
2. Services: CRUD (name, environment, repo URL, health URL, owner)
3. Deployments: log per service (version, status success/failed/rollback, notes, time)
4. Incidents: open / resolve per service (severity, description, timestamps)
5. Dashboard: service status cards, recent deploys, open incidents, simple stats
6. Stretch (only if time): health-check pinger via cron, charts

## Data model (MongoDB / Mongoose)
- User: name, email, passwordHash
- Service: owner(User), name, environment, repoUrl, healthUrl, status
- Deployment: service(Service), version, status, notes, deployedAt
- Incident: service(Service), title, severity, status(open/resolved), createdAt, resolvedAt

## API (Express)
- POST /api/auth/register, POST /api/auth/login
- GET/POST /api/services, GET/PUT/DELETE /api/services/:id
- GET/POST /api/services/:id/deployments
- GET/POST /api/services/:id/incidents, PATCH /api/incidents/:id/resolve
- GET /api/dashboard/summary

## Structure
- server/  (src/models, routes, controllers, middleware, tests)
- client/  (React: pages, components, api layer)

## 72h schedule
- Day 1 (Thu eve): setup, auth, Service CRUD, README skeleton
- Day 2 (Fri): deployments, incidents, dashboard, validation, error handling
- Day 3 (Sat AM): tests, bug fixes, deploy, screenshots, README, submit well before deadline
Commit often with clear messages.

## Code0 log (fill in as you go - needed for README, 3-5 entries)
For each: what you asked Code0 -> how it helped -> what YOU verified -> outcome
1.
2.
3.

## Interview prep
See INTERVIEW.md
