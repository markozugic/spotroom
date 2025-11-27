# Spotroom

Video meeting app built with Angular + Firebase + Electron and Agora WebRTC.

Features:
- Firebase Authentication (Email/Password, Google; guest anonymous join for rooms)
- Create and share room links (copy to clipboard or share via email)
- Web and Electron desktop support
- Tailwind-based dashboard to manage your rooms

## Prerequisites
- Node 18+
- Firebase project (Web app) with Authentication and Firestore enabled
- Agora account (App ID)

## Configuration
1. Firebase
   - Already initialized in `src/app/app.config.ts`.
   - Ensure the Firebase config matches your project (projectId, apiKey, authDomain, etc.).
   - In Firebase Console → Authentication → Sign-in method: Enable Email/Password and Google. Also allow Anonymous if you want guests to join without accounts (the app signs them in anonymously on room join).
2. Agora (no secrets committed)
   - Do NOT commit your Agora App ID into source files. The app reads it at runtime via `window.__env` or a meta tag.
   - Web (dev/prod):
     - Copy `public/config.example.js` to `public/config.js` and set your App ID:
       ```html
       // public/config.js (do not commit)
       window.__env = { AGORA_APP_ID: 'YOUR_AGORA_APP_ID' };
       ```
     - `src/index.html` already attempts to load `config.js` if present.
   - Alternative (meta tag): add this to `src/index.html` `<head>`:
     ```html
     <meta name="agora-app-id" content="YOUR_AGORA_APP_ID">
     ```
   - Electron:
     - Provide `AGORA_APP_ID` as an environment variable when launching Electron. `preload.js` exposes it to the web app at `window.__env.AGORA_APP_ID`.
     - Example:
       ```bash
       AGORA_APP_ID=YOUR_AGORA_APP_ID npm run electron:build
       ```

## Install
```
npm install
```

## Run (Web)
```
npm start
```
Navigate to http://localhost:4200

## Build (Web)
```
npm run build
```

## Run (Electron Desktop)
First build the Angular app, then start Electron:
```
npm run electron:build
# or: 
# ng build --configuration=production --base-href ./
# electron .
```

## Usage
- Login/Register with email or Google.
- Go to Dashboard → Rooms and click "Create" to create a room with a name. You’ll get a shareable link.
- Share the link by copy or email. Anyone with the link can join (guests are signed in anonymously).
- The link opens at `/room/:roomId` and starts the video call via Agora.

## Data model
- `users/{uid}` — profile documents for registered users (created/updated automatically on register/login). Only the owner can read/write their profile.
- `rooms/{roomId}` — top-level collection of rooms. Each room contains:
  - `ownerUid`: UID of the creator
  - `name`: human-friendly room name
  - `createdAt`: timestamp
  - `active`: boolean

Guests access a room by its ID only; the owner manages their own rooms in Dashboard.

## Firestore rules (summary)
- Users
  - `users/{uid}`: owner-only create/read/update/delete (non-anonymous only for create).
- Rooms
  - `get`: public (invitees can open a room by link)
  - `list/create/update/delete`: only the owner (`ownerUid == request.auth.uid`, and non-anonymous for create)

Deploy your rules after changes:
```
firebase deploy --only firestore:rules
```

## Notes
- Logout: Clicking "Logout" in the navbar signs out and redirects to `/login`.
- Agora token: This sample uses no server-generated token for simplicity. For production, enable token authentication and generate tokens server-side. Update the join logic to pass a valid token.
- Electron: The web Agora SDK works inside Electron's Chromium runtime by default. If you need deeper system integration, consider Agora's Electron SDK.
