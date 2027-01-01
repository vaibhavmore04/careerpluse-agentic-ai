# Firebase setup and no-billing deployment

The submission build can run without Firebase in browser demo mode. To sync across devices, use your Firebase project on the **Spark (no-cost)** plan. This route uses Authentication, Firestore and Hosting only. Practice XP, lab passes and quizzes are formative, client-reported and never certification evidence. The existing verified Cloud Functions mode is still available for local emulation; do not deploy it for this submission.

## Configure your Firebase account

1. In [Firebase Console](https://console.firebase.google.com/), create/select your project and register a **Web app** (Project settings → Your apps → Add app → Web). Copy its Firebase SDK configuration, not a service-account key.
2. Under **Build → Authentication → Sign-in method**, enable **Email/Password** and save. Under **Authentication → Settings → Authorized domains**, confirm your Hosting/custom domain and add `localhost` if testing the hosted backend locally.
3. Under **Build → Firestore Database**, create the default database in **Production mode**. Do not enable Storage, Functions, paid APIs or billing.
4. In PowerShell, from the project root, run `Copy-Item .env.example .env`. In `.env`, replace the six `VITE_FIREBASE_*` web configuration values with the console values (bucket may be blank), set `VITE_USE_FIREBASE_EMULATORS=false` and `VITE_FIREBASE_PROGRESS_MODE=practice`. Do not copy a service-account key into the project.
5. Install dependencies and deploy just the approved products using your actual project ID:

   ```powershell
   npm ci
   npx firebase login
   npx firebase projects:list
   $courseProject = 'YOUR_PROJECT_ID'
   npx firebase deploy --only firestore:rules,firestore:indexes --project $courseProject
   npm run build:purejs
   npx firebase deploy --only hosting --project $courseProject
   ```

## Populate Firestore (curriculum and video catalog)

Use an account with Firestore data write permission. If you do not have the Google Cloud CLI, install it with `winget install --id Google.CloudSDK --exact` and reopen PowerShell. Do not use a downloadable service-account key.

```powershell
gcloud auth application-default login
gcloud auth application-default set-quota-project $courseProject
$env:COURSE_FIREBASE_SEED_PROJECT = $courseProject
npm run seed:firestore
Remove-Item Env:COURSE_FIREBASE_SEED_PROJECT
```

Run the seed to refresh previously seeded Firestore curriculum and the media catalog. The local build also includes the bundled curriculum.

On the hosted site, register two test accounts. For account A, complete a stage, pass a quiz/lab, save a note and set a weekly goal. Refresh or sign into A in a fresh browser and confirm they persist. Sign into B and confirm it cannot see A’s data. Check that Modules 01–02 open, 03–30 say Coming Soon, and the introduction plays with captions.

## Local emulator (no account required)

Install Node 22 LTS and Java 21 if missing:

```powershell
winget install --id OpenJS.NodeJS.22 --exact
winget install --id Microsoft.OpenJDK.21 --exact
```

Open a new terminal and start the emulator with `npx firebase emulators:start --only auth,firestore --project careerpluse-agentic-ai-dev`. In a separate terminal:

```powershell
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8080'
npm run seed:emulator
$env:VITE_USE_FIREBASE_EMULATORS = 'true'
$env:VITE_FIREBASE_PROGRESS_MODE = 'practice'
npm run dev:purejs
```

Use the example project ID and demo web configuration for emulation, not your production web app configuration. Set progress mode to `verified` only when also running the existing locally built Functions emulator (`npm --prefix functions ci`, `npm --prefix functions run build`, then `npm run emulators`). No AI API key is required.


## Certificates and verification

- Spark supports the public Firestore verification page and synced practice. It does not deploy the Functions callable. Practice and local/guest/Preview sessions never issue official certificates.
- For local testing, build Functions and start the Auth, Firestore, and Functions emulators against a demo project. Use the same project ID in the frontend. The emulator marks issued records as test credentials.
- Set the callable's `CERTIFICATE_VERIFICATION_BASE_URL` to the verification page prefix (for example `https://<approved-host>/verify`). The callable appends `/<certificate-id>`. The emulator defaults to `http://localhost:5173/verify`; for a physical phone, use a LAN-accessible frontend and emulator on a trusted test network and set `VITE_FIREBASE_EMULATOR_HOST` and the verification base to the development machine's LAN host. Do not expose emulators publicly.
- Production issuance is off by default. After approval, deploy the rules, verified-progress backend, callable and deep-link-capable verification route. Enable `CERTIFICATE_ISSUANCE_ENABLED=true` on the approved backend and `VITE_CERTIFICATE_ISSUANCE_ENABLED=true` in the verified Firebase client. Browser labs are formative; a trusted issuer must independently review completion evidence and set `approved: true` and the approved `studentName` (matching the learner profile) in the server-only `users/{uid}/certificate_approvals/agentic-genai-master` document before production issuance.
- Issuance freezes the name from the learner's authenticated profile. Public records contain the name and credential facts but no Firebase UID or email. The ID is shareable; public lookup does not expose a listing. An authorized administrator can revoke a credential by setting `status: revoked` on its `certificate_verifications/{id}` record. Existing PDFs continue to resolve to the revoked status.
