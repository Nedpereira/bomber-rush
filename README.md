# Bomber Rush

<p align="center">
  <img src="public/icon.svg" alt="Bomber Rush" width="96" height="96" />
</p>

Grid-based bomberman-style arcade game: bombs, enemies, and **20 stages**. UI defaults to Portuguese with optional language switching, online leaderboard via Firebase, and a PWA you can install on mobile or desktop.

**Play in the browser:** [bomber-rush.web.app](https://bomber-rush.web.app/)

## Requirements

- [Node.js](https://nodejs.org/) 18 or newer (LTS recommended)

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints in the terminal (usually `http://localhost:5173`).

### Firebase (leaderboard)

The scoreboard uses Firestore. To enable the leaderboard in development:

1. Copy `.env.example` to `.env`
2. Fill in the `VITE_FIREBASE_*` variables from your project in the [Firebase console](https://console.firebase.google.com/)

Without `.env`, the game still runs; only the cloud leaderboard may be unavailable.

## Scripts

| Command           | Description              |
| ----------------- | ------------------------ |
| `npm run dev`     | Development server       |
| `npm run build`   | Production build → `dist/` |
| `npm run preview` | Preview the production build locally |
