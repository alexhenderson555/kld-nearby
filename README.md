# KLD Nearby

A two-tab mobile prototype for Kaliningrad. Pick a display name to join a shared city chat, or browse upcoming events by date. The chat uses Firestore. The event list uses a local sample file.

[Interactive demo](https://alexeyfeskov.cv/#work/kld-nearby) · [Chat screen](screens/ChatScreen.tsx) · [Event sorting](components/EventsUtils.ts) · [Firebase setup](lib/firebase.ts)

<img src="https://alexeyfeskov.cv/images/shots/kld-nearby-02-chat.webp" width="236" alt="City chat with a display name"> <img src="https://alexeyfeskov.cv/images/shots/kld-nearby-05-events.webp" width="236" alt="Local events feed"> <img src="https://alexeyfeskov.cv/images/shots/kld-nearby-06-events-scrolled.webp" width="236" alt="More upcoming events">

## What's here

- **Chat tab** (`screens/ChatScreen.tsx`) — a single Firestore-backed group chat. Users are signed in anonymously via Firebase Auth and pick a display name once (stored locally via AsyncStorage); messages are shared by everyone in real time, capped at the most recent 200.
- **Events tab** (`screens/EventsScreen.tsx`) — reads a static list from `assets/events.json` and shows upcoming events sorted by date. Editing that file is the only way to add/update events for now.

## Setup

1. **Install dependencies** (from the project root):
   ```
   npm ci
   ```

2. **Create a free Firebase project**: go to https://console.firebase.google.com and create a new project.

3. **Enable the two things this app needs**, inside that Firebase project:
   - **Firestore Database** — Build → Firestore Database → Create database (use a separate development project with access rules).
   - **Anonymous authentication** — Build → Authentication → Sign-in method → enable "Anonymous".

4. **Register a Web app** in the project: Project settings → General → Your apps → Add app → Web. Copy the resulting config values (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).

5. **Create your `.env` file**:
   ```
   cp .env.example .env
   ```
   Then fill in the six `EXPO_PUBLIC_FIREBASE_*` values from step 4. Never commit `.env` — it's already git-ignored.

6. **Start the dev server**:
   ```
   npx expo start
   ```
   If you change `.env` values, restart with `npx expo start -c` to clear the Metro cache so the new environment variables are picked up.

7. **Test on your phone**: install the **Expo Go** app (App Store / Google Play), then scan the QR code printed in the terminal. Your phone and computer need to be on the same network for this to work out of the box.

## Known limitations

- Events are static (a checked-in JSON file) — there's no admin UI or backend to add events; someone has to edit `assets/events.json` and ship a new build/update.
- Chat has no moderation, blocking, or reporting — anyone with a display name can post to everyone.
- Chat history is capped at 200 messages with no pagination; older messages simply fall off.
- Anonymous auth means identity resets if the user clears app storage or reinstalls — display names aren't tied to any real account.
- No push notifications for new chat messages or upcoming events.
- Firestore security rules aren't included/documented here — set them up in the Firebase console before using this beyond local testing.
