# CareerPluse — Agentic AI & Generative AI Academy

CareerPluse is an interactive course by Heal Bharat Services LLP. The roadmap outlines 30 modules; Modules 01–02 are available now, and Modules 03–30 are marked Coming Soon.

## Features

- Animated Three.js processor with a reduced-motion fallback, captioned cinematic introduction, and interactive AI agent trace.
- Nine lessons with study materials, on-demand PDF notes, nine quizzes, and nine browser-based Python labs.
- AI Workbench with prompt, agent, and retrieval (RAG) simulations.
- Student dashboard and local browser progress; optional authenticated Firestore practice sync.

**Stack:** React, TypeScript, Tailwind CSS, Three.js, Vite/Webpack, Pyodide, Firebase Auth, Firestore, and optional Cloud Functions.

## Run locally without an account

Install Node.js 22 LTS, open a terminal in the project folder, and run:

```sh
npm ci
npm run dev:purejs
```

Open [localhost:5173](http://localhost:5173/). **Do not create an environment file for demo mode.** Without Firebase credentials or a running emulator, the site uses the bundled lessons and stores progress in the current browser. Internet is still needed for YouTube, the browser Python runtime and other CDN-loaded assets. No paid API or model key is needed. PDF notes are generated from lesson content in the browser.

```sh
npm run validate:content
npm run test:node
npm run build:purejs
```

The production build writes to `dist/`. The Webpack commands also work on restricted Windows hosts where native Vite tooling may be blocked. For the optional backend only, run `npm --prefix functions ci` followed by `npm --prefix functions run build`. If your Windows application policy blocks the optional backend installer, use `npm --prefix functions ci --ignore-scripts` before building the Functions TypeScript. The frontend demo does not need this step.

## Optional Firebase setup

Start in demo mode unless you need cross-device persistence. For that, copy `.env.example` to `.env` and follow the [Firebase setup guide](docs/FIREBASE_SETUP.md) for your own Firebase project, Email/Password Auth, Firestore rules and seed data. The example contains only placeholders and public client configuration fields. Keep Admin credentials and model API keys outside the repository. Firebase Spark practice mode needs no Cloud Functions deployment or billing activation.

## Publishing to GitHub

The original-quality introduction is about 31 MiB. It is included at its existing path and exceeds GitHub's 25 MiB browser-upload limit, but fits in ordinary Git. Publish using GitHub Desktop or a normal Git push, not browser drag-and-drop. No Git LFS or video conversion is required. See [GitHub's file limits](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github).

## Project documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Content authoring](docs/CONTENT_AUTHORING.md)
- [Video production and hosting](docs/VIDEO_PRODUCTION.md)
- [Progress and verification](docs/PROGRESS_TRACKER.md)
