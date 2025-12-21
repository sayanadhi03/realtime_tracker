# Realtime Tracker

**Realtime Tracker** is a small full-stack app for tracking real-time events with a Node.js backend and a Vite + React frontend. This repository contains two main folders: `Backend/` and `frontend/`.

**Demo**
- Run the backend and frontend locally to see the live tracker UI and the server delivering data/events.

**Features**
- Lightweight Node.js backend serving API and static assets
- Modern Vite + React frontend for a responsive UI
- Easy local development and build scripts

**Tech Stack**
- Backend: Node.js, Express (simple server in [Backend/app.js](Backend/app.js))
- Frontend: Vite, React (entry: [frontend/src/main.jsx](frontend/src/main.jsx))

**Repository Structure**
- [Backend](Backend) — server code and views
  - [Backend/app.js](Backend/app.js)
  - [Backend/package.json](Backend/package.json)
  - [Backend/public](Backend/public)
  - [Backend/views/index.ejs](Backend/views/index.ejs)
- [frontend](frontend) — client app built with Vite + React
  - [frontend/src/App.jsx](frontend/src/App.jsx)
  - [frontend/index.html](frontend/index.html)
  - [frontend/package.json](frontend/package.json)

**Getting Started**

Prerequisites
- Node.js >= 16
- npm (or yarn)

Quick start (run both services locally)

1. Start the backend

```bash
cd Backend
npm install
# start with npm script if defined, otherwise use node
npm start || node app.js
```

2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the frontend dev server URL printed by Vite (usually `http://localhost:5173`) to view the app. The backend typically runs on `http://localhost:3000` (check console output).

Production build

- Build the frontend

```bash
cd frontend
npm run build
```

- Optionally serve the built frontend with a static server or place build files into the backend's static folder.

Development tips
- Backend logs: watch `Backend/app.js` for server behavior and endpoints.
- Frontend: edit files in `frontend/src/` and Vite will hot-reload changes.

Useful Commands
- Backend: `cd Backend && npm install && npm start`
- Frontend (dev): `cd frontend && npm install && npm run dev`
- Frontend (build): `cd frontend && npm run build`

Contributing
- Thanks for wanting to help! Create issues or PRs describing your change. Keep PRs small and focused.

License
- MIT — feel free to reuse and adapt.

Thanks for using Realtime Tracker. If you want, I can also:
- Add badges and a screenshot section
- Add a `Makefile` or root `package.json` scripts to run both services together
- Update the `frontend/README.md` with more specifics

