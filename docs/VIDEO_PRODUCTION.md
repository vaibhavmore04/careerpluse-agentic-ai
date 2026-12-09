# Course introduction and video publishing

The introduction is an original 1920×1080, 30 fps CareerPluse motion-graphics video. The graphics were drawn procedurally with Canvas in Chrome and encoded with FFmpeg. A quiet original synthesized score accompanies the narration. Narration is an original script rendered locally with the [Kokoro-82M neural model](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), using the included `af_heart` synthetic voice via `kokoro-js`. The engine and model weights are not distributed with the app. No cloned voice, third-party music, paid service or third-party footage was used. The English captions are included alongside the hosted MP4.

## Re-render on Windows (not required for deployment)

Keep the original narrated MP4 and its WebVTT together in the ignored .mvp-tools/intro-backup directory. The cinematic renderer uses those master assets as inputs.

```powershell
New-Item -ItemType Directory -Force .mvp-tools
npm install --prefix .mvp-tools --no-audit --no-fund @ffmpeg-installer/win32-x64@4.1.0
node scripts/render-cinematic-introduction.cjs
```

The renderer uses installed Chrome (override with COURSE_CHROME if needed) and stages the MP4 and updated VTT under .mvp-tools. Preview with --preview; publish the staged files only after checking playback. The landing page plays the site MP4 by default. The six existing Module 01 production packages remain scripts and storyboards.
## Optional YouTube Unlisted mirror

1. In your organization’s YouTube Studio, choose **Create → Upload videos**, select the MP4, set **Visibility → Unlisted**, and publish.
2. In **Content → video → Details → Show more**, leave **Allow embedding** enabled. In **Subtitles**, add English and upload the included VTT file with timing.
3. Copy the 11-character video ID. In Firestore console, open `media_catalog/agentic-genai-master` (seed it first) and set the string field `introductionYouTubeId` to that ID. Alternatively set `$env:COURSE_INTRO_YOUTUBE_ID = 'YOUR_VIDEO_ID'` before running the seed. To disable the YouTube option later, delete the field.
4. Test the signed-out website in a private browser: play the site copy, switch to YouTube, start playback, then switch back. Check the YouTube Studio visibility and captions. Unlisted is not private; anyone with the link can view it.

## External lesson videos

Lessons use official YouTube embed players, not copies of the videos. Verify a publisher title and its embeddable iframe with `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=VIDEO_ID&format=json`. On December 9, 2026, all nine lesson IDs returned oEmbed metadata and reached the YouTube iframe player's `PLAYING` state from a local Chrome test. This does not guarantee playback in every region, browser, or deployed domain. Run a playback check on the deployed domain; lesson watch stages retain direct YouTube links and written fallbacks. Module 02 also links directly to the Python documentation for every lesson.

