# Metro HealthCare

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D16-brightgreen)](#requirements)

A simple hospital / patient management system providing a REST API (Express + Mongoose) and a lightweight React + Vite frontend. The project demonstrates JWT-based auth, patient and appointment management, digital health cards, and a small test suite.

## Table of contents

- [What it does](#what-it-does)
- [Why it’s useful](#why-its-useful)
- [Key features](#key-features)
- [Tech stack & structure](#tech-stack--structure)
- [Getting started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Environment variables](#environment-variables)
  - [Backend (API)](#backend-api)
  - [Frontend (Web UI)](#frontend-web-ui)
  - [Running tests](#running-tests)
- [Where to get help](#where-to-get-help)
- [Maintainers & contributing](#maintainers--contributing)
- [Notes](#notes)

## What it does

Metro HealthCare is a small full-stack example app for managing patients, doctors and appointments. It provides:

- A REST API for patient registration, authentication (JWT), appointments and doctor schedules.
- A React frontend (Vite) that consumes the API with an Axios wrapper at `frontend/src/services/api.js`.
- Utilities for generating a digital health card and downloading it as HTML.

## Why its useful

- Good starter code for building healthcare-style CRUD apps with authentication.
- Demonstrates secure server practices: JWT auth, role-based authorization middleware, basic request validation and rate limiting (see `backend/middleware`).
- Includes unit/integration tests for core services and easy local seeding for demo data.

## Key features

- JWT-based authentication and role-based authorization
- Patient registration, profile update and digital health card
- Doctor listing and appointment booking
- Simple test suite (Vitest + Supertest) and seed scripts

## Tech stack & structure

- Backend: Node.js, Express, Mongoose (MongoDB)
  - Entry: `backend/server.js`
  - DB connection: `backend/config/db.js`
  - Routes: `backend/routes/*.js` (mounted under `/api/*`)
  - Auth middleware: `backend/middleware/authMiddleware.js`
- Frontend: React + Vite
  - API wrapper: `frontend/src/services/api.js`

Repository layout (top-level):

- `backend/` — API server, models, routes, tests and seed scripts
- `frontend/` — React + Vite single-page app

## Getting started

Below are quick steps to get the project running locally. All commands are intended to be run from the repository root unless noted.

### Prerequisites

- Node.js 16+ (project `engines` require >=16)
- npm (or Yarn)
- MongoDB (local or Atlas)

### Environment variables

Create a `.env` file in `backend/` with at least the following keys:

```
MONGODB_URI=mongodb://localhost:27017/metro-healthcare
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
PORT=5000
```

For the frontend, create a `.env` (or set env when running Vite):

```
VITE_API_URL=http://localhost:5000/api
```

### Backend (API)

Install dependencies and start the dev server:

```powershell
cd backend
npm install
npm run dev    # starts nodemon server.js
```

Populate demo data (optional):

```powershell
npm run seed
```

Health check: open `GET http://localhost:5000/api/health` (server root also responds with a running message).

API prefixes used by the backend (examples):

- `/api/auth` — login, token verify
- `/api/patients` — patient registration and profile
- `/api/doctors` — doctor listings
- `/api/appointments` — booking and schedule

When adding or protecting routes follow the existing patterns in `backend/routes/*.js` and use the `authenticateToken`/`authorizeRoles` middleware exported from `backend/middleware/authMiddleware.js`.

### Frontend (Web UI)

Install and run the frontend dev server:

```powershell
cd frontend
npm install
npm run dev
```

The frontend Axios instance is in `frontend/src/services/api.js` and expects the token to be available via `utils/auth.js` (localStorage-based helpers).

### Running tests

Backend tests use Vitest and Supertest. From `backend/`:

```powershell
cd backend
npm test         # runs test suite (excludes expensive performance test by default)
npm run test:all # run all tests including performance tests
```

## Where to get help

- Open an issue in this repository for bugs or feature requests.
- For questions about running or contributing, see `CONTRIBUTING.md`.

## Maintainers & contributing

Maintained by: Metro HealthCare (see project metadata in `backend/package.json`).

Want to contribute? Please read `CONTRIBUTING.md` for the lightweight contributor workflow. Keep pull requests focused and small; add tests for new server behaviour.

## Notes

- This repository intentionally keeps API responses in a consistent JSON shape: `{ success: boolean, message?: string, data?: any }` — see existing controllers for examples.
- Do not change environment variable names without updating both `backend` and `frontend`.
- For longer docs (API reference, debugging, deployment), add a `docs/` folder or GitHub Wiki and link from this README.

---

If you'd like, I can also add a short `docs/` page for API endpoints or a small CI action to run tests on PRs.
