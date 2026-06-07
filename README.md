# Arunijone SMA — Social Media Management System

A web-based Social Media Management System that lets **Admins** and **Managers** create,
review, approve and publish content across multiple social platforms from one place.

This repository contains the **React.js frontend** (Phase 1). The UI is intentionally
clean and minimal — inspired by Google / Apple design language. It currently runs on an
in-browser mock data layer (localStorage) so every flow is fully clickable without a
backend. Backend-dependent pieces (real publishing, live message sync, the scheduled
cleanup job) are stubbed and clearly marked for the next phase.

## Tech stack

- React 19 + Vite
- React Router
- Plain CSS design system (CSS variables, no UI framework)
- localStorage-backed store (`src/data/store.jsx`)

## Getting started

```bash
npm install
npm run dev      # start the dev server (http://localhost:5173)
npm run build    # production build
npm run lint     # eslint
```

## Demo accounts

| Role    | Email                  | Password     |
| ------- | ---------------------- | ------------ |
| Admin   | admin@arunijone.com    | admin123     |
| Manager | priya@arunijone.com    | manager123   |
| Manager | arjun@arunijone.com    | manager123   |

You can also click a demo account on the sign-in screen to log in instantly.

## Features

### Admin panel
- **Account connectivity** — connect / disconnect company social accounts per platform.
- **Companies** — add and manage companies.
- **Managers** — create manager accounts and assign one or more companies.
- **Content approval** — review submissions (unified or per-platform), approve (auto-publish)
  or reject with feedback.
- **Inbox** — incoming messages and commands from every channel unified in Arunijone SMA.

### Manager panel
- **Company selection** — only companies assigned by the admin are available.
- **Unified posting** — one caption + media set across multiple selected platforms.
- **Customized posting** — different caption + media per platform.
- **Submission tracking** — pending / approved / rejected status with admin feedback.

### Supported platforms (Phase 1)
Facebook · Instagram · LinkedIn · YouTube · WhatsApp · Reddit · Pinterest · Threads · Tumblr

## Notes on backend-dependent behavior

The following are implemented as front-end stubs and need a backend in Phase 2:

- **Auto-publishing** on approval — the UI marks posts as published; real API publishing
  requires server-side OAuth + platform APIs.
- **Unified inbox** — messages/commands are seeded and can be simulated via the "Simulate
  incoming" button; production needs platform webhooks.
- **7-day cleanup** — old `scheduled` posts are auto-cleared when the 7-day window elapses
  (handled in `src/data/store.jsx`); production should run this as a server cron job.

## Project structure

```
src/
  components/   shared UI (Layout, Modal, PlatformIcon, StatusBadge, PostContent, …)
  data/         seed.js (mock data) + store.jsx (state, persistence, cleanup)
  pages/        Login, admin/*, manager/*
  utils/        platforms.js, format.js
```
