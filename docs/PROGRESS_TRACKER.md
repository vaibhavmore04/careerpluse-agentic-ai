# Submission status

- **Available:** Modules 01–02, with 9 eight-stage lessons, 9 practical Python labs, 9 five-question quizzes, study materials, flashcards, downloadable PDF notes and 9 linked YouTube tutorials.
- **Coming Soon:** Modules 03–30 and industry projects, unchanged.
- **Video:** One original 720p course introduction with English captions and a YouTube Unlisted mirror option. The six existing lesson video scripts remain available as fallbacks; they are not rendered videos.
- **Firebase:** Auth, enrollment, owner-only notes/reflections and transactional practice progress are ready for a Spark project. Server-verified checkpoint logic remains available in the existing Functions path. The Spark build does not require Functions, Storage, a paid API or billing.
- **Deployment:** Use the organization’s own Firebase project and YouTube account. See [Firebase setup](FIREBASE_SETUP.md) and [Video production](VIDEO_PRODUCTION.md).

## Verification

The submission build passed with Webpack bundle-size warnings. All 13 Node tests and four Firestore Rules tests passed. Chrome verified the local MP4 and captions, all nine Pyodide labs, and the lesson flow through quiz, Apply, and dashboard reload. The Auth/Firestore emulators also passed a two-account check for registration, Module 02 progress and note persistence, and account isolation. All nine lesson YouTube players reached playback in Chrome. Live production Firebase and the optional Unlisted mirror are pending owner-account configuration.

Run these commands from the project root:

```powershell
npm run validate:content
npm run test:node
npm run build:purejs
node tests/e2e/browser_journey.mjs
```

With the Firestore emulator running, use `npm run test:rules` for owner isolation and write protection checks. It clears the emulator test project, so seed the content afterwards. The browser journey requires Google Chrome on Windows. The pure-JavaScript Webpack path is provided because some Windows application-control policies block native Vite dependencies.

