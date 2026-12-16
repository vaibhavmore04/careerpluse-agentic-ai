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
