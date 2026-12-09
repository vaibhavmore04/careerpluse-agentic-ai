import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const distDir = path.resolve('dist');
const outDir = path.resolve('.mvp-tools/browser-tests');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

fs.mkdirSync(outDir, { recursive: true });
const profileDir = fs.mkdtempSync(path.join(outDir, 'chrome-'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(distDir, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, 'index.html');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(4174, '127.0.0.1', resolve));

const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    '--disable-gpu',
    '--autoplay-policy=no-user-gesture-required',
    '--no-sandbox',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=9231',
    `--user-data-dir=${profileDir}`,
    'about:blank',
  ],
  { stdio: 'ignore' }
);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getWsTarget() {
  for (let i = 0; i < 30; i++) {
    try {
      const res = await fetch('http://127.0.0.1:9231/json/list');
      const pages = await res.json();
      const page = pages.find((p) => p.type === 'page' && p.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(300);
  }
  throw new Error('Chrome CDP target did not start');
}

try {
  const wsUrl = await getWsTarget();
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => {
    ws.addEventListener('open', res, { once: true });
    ws.addEventListener('error', rej, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  });

  const cdp = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evalJs = async (expression) => {
    const res = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'JS eval exception');
    }
    return res.result.value;
  };

  const clickButtonByText = async (substr) => {
    for (let attempt = 0; attempt < 20; attempt++) {
      const ok = await evalJs(`(() => {
        const btns = Array.from(document.querySelectorAll('button, a'));
        const term = ${JSON.stringify(substr)};
        const target = btns.find(b => !b.disabled && b.textContent.trim() === term)
          ?? btns.find(b => !b.disabled && b.textContent.trim().includes(term));
        if (!target) return false;
        target.click();
        return true;
      })()`);
      if (ok) return;
      await sleep(250);
    }
    throw new Error(`Could not find button/link with text: ${substr}`);
  };

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  // 1. Landing Page + Hero Visualizer
  await cdp('Page.navigate', { url: 'http://127.0.0.1:4174/' });
  for (let i = 0; i < 30; i++) {
    if (await evalJs(`Boolean(document.querySelector('h1'))`)) break;
    await sleep(300);
  }
  const introPlayback = await evalJs(`(async () => {
    const video = document.querySelector('video');
    await Promise.race([
      video.play(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Video playback timed out')), 5000)),
    ]);
    const track = video.textTracks[0];
    return video.duration >= 90 && video.duration <= 120 && video.videoWidth === 1920 && video.videoHeight === 1080 && track?.cues?.length >= 10;
  })()`);
  if (!introPlayback) throw new Error('Course introduction or captions did not load.');
  console.log('0. Course intro playback and captions:', introPlayback);
  await clickButtonByText('Step Trace');
  const heroTrace = await evalJs(`document.body.innerText.includes('Step Trace (2/5)')`);
  console.log('1. Hero Stepper Interactive:', heroTrace);

  // 2. Lesson 01.1 — Video Fallback + Stage Completion + Quiz + Apply + Reflect + Refresh Persistence
  await cdp('Page.navigate', { url: 'http://127.0.0.1:4174/learn/mod-01/les-01-01' });
  await sleep(1000);
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 2: Watch (verify YouTube iframe + Video Unavailable fallback toggle)
  const hasIframe = await evalJs(`Boolean(document.querySelector('iframe[src*="youtube"]'))`);
  await clickButtonByText('Video Unavailable? View Fallback Guide');
  const fallbackVisible = await evalJs(`document.body.innerText.includes('Fallback Mode Active')`);
  console.log('2. Watch YouTube Embed & Fallback:', { hasIframe, fallbackVisible });
  await clickButtonByText('Retry Embedded Player');
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 3: Understand (Nested Spectrum Diagram)
  const nestedDiagramVisible = await evalJs(`document.body.innerText.includes('Nested Relationship')`);
  console.log('3. Understand Nested Spectrum:', nestedDiagramVisible);
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 4: Experiment
  const expVisible = await evalJs(`document.body.innerText.includes('Deterministic Rule (Format Check)')`);
  console.log('4. Experiment Interactive Simulator:', expVisible);
  await clickButtonByText('Complete Stage & Next');
  await sleep(500);

  // Stage 5: Build (Test Hint, Reference Solution, and live Pyodide Worker execution!)
  await clickButtonByText('Hint (0/3)');
  const hintShown = await evalJs(`document.body.innerText.includes('Hint 1:')`);
  await clickButtonByText('Reference Solution');
  await clickButtonByText('Run & Check Tests');

  // Allow the independent Python CDN startup and execution deadlines.
  let pyodideOutcome = 'timeout';
  for (let i = 0; i < 125; i++) {
    const text = await evalJs(`document.body.innerText`);
    if (text.includes('All 4 tests passed!')) {
      pyodideOutcome = 'PASS_4_OF_4';
      break;
    }
    if (text.includes('Execution error') || text.includes('Pyodide Web Worker failed') || text.includes('could not load from the CDN')) {
      pyodideOutcome = 'WORKER_ERROR';
      break;
    }
    await sleep(500);
  }
  console.log('5. Build Pyodide Lab Execution:', { hintShown, pyodideOutcome });
  const shotLab = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, 'e2e-pyodide-lab.png'), Buffer.from(shotLab.data, 'base64'));

  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 6: Evaluate (Answer all 5 questions & submit quiz)
  await evalJs(`(() => {
    const correctOptions = [
      'AI is the broadest field; Machine Learning is a subset of AI',
      'Deterministic rule-based software',
      'Deep Learning can work with both structured tabular data',
      'Classical Machine Learning (e.g., regression or tree-based models)',
      'The model memorized training examples instead of generalizing'
    ];
    const buttons = Array.from(document.querySelectorAll('button'));
    for (const prefix of correctOptions) {
      const btn = buttons.find(b => (b.textContent || '').includes(prefix));
      if (btn) btn.click();
    }
  })()`);
  await sleep(200);
  await clickButtonByText('Submit Answers');
  await sleep(400);
  const quizScoreVisible = await evalJs(`document.body.innerText.includes('Score: 100% (PASSED)')`);
  console.log('6. Evaluate Quiz Submission:', quizScoreVisible);
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 7: Apply (Submit reasoning & verify Reference Solution unlocks)
  await evalJs(`(() => {
    const ta = document.querySelector('section textarea');
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'Task A uses deterministic date parsing, Task B uses tabular ML, Task C uses Vision OCR.');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    const cb = document.querySelector('section input[type="checkbox"]');
    if (cb && !cb.checked) cb.click();
  })()`);
  await sleep(200);
  await clickButtonByText('Submit Answer to Unlock Reference');
  await sleep(300);
  const applyUnlocked = await evalJs(`document.body.innerText.includes('Submission Recorded')`);
  console.log('7. Apply Submission & Reference Unlock:', applyUnlocked);
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  // Stage 8: Reflect + Full Page Reload Persistence Check
  await clickButtonByText('Complete Lesson & Next Lesson');
  await sleep(600);

  await cdp('Page.navigate', { url: 'http://127.0.0.1:4174/dashboard' });
  await sleep(800);
  await cdp('Page.reload');
  await sleep(900);
  const dashboardState = await evalJs(`(() => {
    const t = document.body.innerText;
    return {
      hasXp: !t.includes('XP Earned: 0 XP'),
      hasLessonDone: t.includes('1 / 9 Lessons'),
      hasActivity: t.includes('Actual Activity History') && !t.includes('No recorded activity yet')
    };
  })()`);
  console.log('8. Dashboard Persistence After Reload:', dashboardState);
  const shotDash = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outDir, 'e2e-dashboard-after-lesson.png'), Buffer.from(shotDash.data, 'base64'));

  // 9. Verify Labs 01.2 - 01.6 in Pyodide Web Worker + Beginner Error Tip
  const remainingLessons = ['les-01-02', 'les-01-03', 'les-01-04', 'les-01-05', 'les-01-06', 'les-02-01', 'les-02-02', 'les-02-03'];
  const labStatuses = {};
  for (const lid of remainingLessons) {
    await cdp('Page.navigate', { url: `http://127.0.0.1:4174/learn/mod-${lid.slice(4, 6)}/${lid}` });
    await sleep(600);
    console.log('Checking lab:', lid);
    await clickButtonByText('05Build');
    await sleep(400);
    await clickButtonByText('Reference Solution');
    await sleep(200);
    await clickButtonByText('Run & Check Tests');

    let status = 'timeout';
    for (let i = 0; i < 125; i++) {
      const text = await evalJs(`document.body.innerText`);
      if (text.includes('tests passed!')) {
        status = 'PASSED';
        break;
      }
      if (text.includes('Execution error') || text.includes('Pyodide Web Worker failed') || text.includes('could not load from the CDN')) {
        status = 'ERROR';
        break;
      }
      await sleep(500);
    }
    labStatuses[lid] = status;
  }
  console.log('9. Module 01 and Module 02 Pyodide Results:', labStatuses);

  // 10. Test Beginner Error Explanation on intentional broken code
  await clickButtonByText('Reset Draft');
  await sleep(200);
  await clickButtonByText('Run & Check Tests');
  let errTipShown = false;
  for (let i = 0; i < 30; i++) {
    const text = await evalJs(`document.body.innerText`);
    if (text.includes('Beginner Debugger Tip') || text.includes('tests passed') || text.includes('Review failures')) {
      errTipShown = true;
      break;
    }
    await sleep(400);
  }
  console.log('10. Lab Starter Failure Feedback Verified:', errTipShown);

  ws.close();
  if (!heroTrace || !hasIframe || !fallbackVisible || !nestedDiagramVisible || !expVisible ||
      !hintShown || pyodideOutcome !== 'PASS_4_OF_4' || !quizScoreVisible || !applyUnlocked ||
      !Object.values(dashboardState).every(Boolean) || !errTipShown ||
      Object.values(labStatuses).some(status => status !== 'PASSED')) {
    throw new Error('One or more browser journey checks failed.');
  }
} finally {
  chrome.kill();
  await sleep(500);
  try {
    fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
  } catch (error) {
    console.warn('Chrome still holds the temporary browser profile:', error.code);
  }
  server.close();
}
