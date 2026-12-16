# Submission status

- **Available:** Modules 01–30, with 93 eight-stage lessons, 93 practical Python labs, 93 five-question quizzes, study materials, flashcards, downloadable PDF notes and 93 interactive demonstrations.
- **Completion:** Pass all 30 module finals to earn 1,000 XP and the AI Master achievement. Additional industry projects remain planned.
- **Video:** The original local course introduction with English captions.
- **Firebase:** Auth, enrollment, owner-only notes/reflections and transactional practice progress are ready for a Spark project. Server-verified checkpoint logic remains available in the existing Functions path. The Spark build does not require Functions, Storage, a paid API or billing.


## Verification



Run these commands from the project root:

```powershell
npm run validate:content
npm run test:node
npm run build:purejs
node tests/e2e/browser_journey.mjs
```

With the Firestore emulator running, use `npm run test:rules` for owner isolation and write protection checks. It clears the emulator test project, so seed the content afterwards. The browser journey requires Google Chrome on Windows. The pure-JavaScript Webpack path is provided because some Windows application-control policies block native Vite dependencies.

