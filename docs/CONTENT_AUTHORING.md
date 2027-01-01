# Content Authoring Guide (Modules 01–30)

All curriculum content is validated against Zod schemas in `content/schemas/curriculum.ts` before seeding or rendering.

## Module Registration Checklist (For Modules 02–30)
1. Create `content/modules/mod-XX/` containing:
   - `lessons.ts` (each lesson implementing `learn`, `explore`, `practice`, `challenge`, and `review`)
   - `labs.ts` (including `starterCodeGuide`, `publicTests`, `hints`, `assessmentType`)
   - `quizzes.ts` (`MOD_XX_QUIZZES` + `MOD_XX_ANSWER_KEYS` with 5–10 questions across `basic`, `intermediate`, `scenario`, `debug`)
   - `videoPackages.ts` (narration script, storyboard scenes, `.vtt` captions, review checklist)
2. Include the module's content in `content/modules/available.ts`.
3. Update `contentReadiness: 'complete'` and chapter/lesson metadata inside `content/manifest/courseManifest.ts`.
4. Run `npm run validate:content` to verify schemas, answer-key bounds, and video package links.

## Pedagogical Standard (Beginner-First)
- Explain every term in simple words (`What is it? -> Simple definition -> Why needed -> Everyday example -> How it works -> Visual -> Terminology -> Practical example -> Real-world app -> Common mistakes -> Key takeaways`).
- Write explanations, demonstrations, and feedback in English.
- Never inflate module/lab completion counts using placeholder files.
