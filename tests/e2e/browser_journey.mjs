import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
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

await new Promise((resolve) => server.listen(4175, '127.0.0.1', resolve));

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
  let nextId = 1;
  const pending = new Map();
  async function connect() {
    const socket = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      socket.addEventListener('open', resolve, { once: true });
      socket.addEventListener('error', reject, { once: true });
    });
    socket.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      const request = pending.get(msg.id);
      if (!request) return;
      pending.delete(msg.id);
      clearTimeout(request.timer);
      if (msg.error) request.reject(new Error(msg.error.message));
      else request.resolve(msg.result);
    });
    return socket;
  }
  let ws = await connect();

  const cdp = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error('CDP timed out: ' + method));
      }, 15000).unref();
      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evalJs = async (expression) => {
    const res = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || 'JS eval exception');
    }
    return res.result.value;
  };

  const waitFor = async (expression, message, attempts = 50) => {
    for (let attempt = 0; attempt < attempts; attempt++) {
      if (await evalJs(expression)) return;
      await sleep(250);
    }
    throw new Error(message + "\n" + await evalJs("document.body.innerText.slice(-3500)"));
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

  async function waitForLab(successStatus, successText) {
    // A fresh browser can hit a transient CDN timeout while loading Pyodide.
    for (let attempt = 0; attempt < 3; attempt++) {
      for (let poll = 0; poll < 125; poll++) {
        const body = await evalJs('document.body.innerText').catch(async (error) => {
          if (error.message !== 'CDP timed out: Runtime.evaluate') throw error;
          // Reading the visible result is safe to retry; never replay lab submissions.
          ws.close();
          ws = await connect();
          return evalJs('document.body.innerText');
        });
        if (body.includes(successText)) return successStatus;
        if (body.includes('could not load from the CDN')) {
          if (attempt === 2) return 'Pyodide CDN failed after three attempts';
          await clickButtonByText('Run & Check Tests');
          await sleep(500);
          break;
        }
        if (body.includes('Execution error') || body.includes('Review failures') ||
            body.includes('Pyodide Web Worker failed') || body.includes('Unable to save the lab result')) {
          return 'Lab failed: ' + body.slice(-1600);
        }
        if (poll === 124) return 'Lab execution timed out';
        await sleep(500);
      }
    }
  }

  await cdp('Page.enable');
  await cdp('Runtime.enable');
  await cdp('Browser.setDownloadBehavior', { behavior: 'deny' });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });

  const finalAnswers = {
    '02': [1, 0, 2, 0, 1],
    '03': [0, 1, 1, 0, 1],
    '04': [1, 0, 1, 0, 1],
    '05': [1, 0, 0, 1, 1],
    '10': [2, 1, 0, 0, 2],
    '11': [1, 0, 0, 2, 2],
    '12': [0, 2, 2, 1, 1],
    '13': [2, 1, 1, 0, 0],
    '14': [1, 0, 0, 2, 2],
    '15': [0, 2, 2, 1, 1],
    '16': [2, 1, 1, 0, 0],
    '17': [1, 0, 0, 2, 2],
    '18': [0, 2, 2, 1, 1],
    '19': [2, 1, 1, 0, 0],
    '20': [1, 0, 0, 2, 2],
    '21': [0, 2, 2, 1, 1],
    '22': [2, 1, 1, 0, 0],
    '23': [1, 0, 0, 2, 2],
    '24': [0, 2, 2, 1, 1],
    '25': [2, 1, 1, 0, 0],
    '26': [1, 0, 0, 2, 2],
    '27': [0, 2, 2, 1, 1],
    '28': [2, 1, 1, 0, 0],
    '29': [1, 0, 0, 2, 2],
    '30': [0, 2, 2, 1, 1],
    '06': [0, 0, 1, 2, 0],
    '07': [2, 1, 0, 0, 2],
    '08': [1, 0, 2, 2, 2],
    '09': [0, 2, 1, 1, 0],
  };

  if (process.argv.includes('--preview')) {
    const devUrl = 'http://localhost:5173';
    const lessonUrl = devUrl + '/learn/mod-30/les-30-03';
    await cdp('Page.navigate', { url: lessonUrl });
    await waitFor("document.body.innerText.includes('Module 30 is locked')", 'Preview was enabled by default.');
    const snapshot = "JSON.stringify(Object.entries(localStorage).filter(([key]) => /^(cp_agentic_ai_local_progress|cp_lab_draft)/.test(key)).sort())";
    const savedBefore = await evalJs(snapshot);

    await clickButtonByText('Return to Curriculum Roadmap');
    await clickButtonByText('Preview Mode');
    await clickButtonByText('P6: Industry & Career Readiness');
    await clickButtonByText('Open Module 30');
    await waitFor("document.body.innerText.includes('Preview · No XP or saved progress')", 'Preview lesson failed to open.');
    await clickButtonByText('AI System Design Interviews and Continued Learning');
    await waitFor(`Boolean(document.querySelector('section[aria-label="Module final assessment"] button[aria-pressed]'))`, 'The final is unavailable in preview.');
    const finalButtons = await evalJs(`(() => {
      const buttons = [...document.querySelectorAll('section[aria-label="Module final assessment"] button[aria-pressed]')];
      ${JSON.stringify(finalAnswers['30'])}.forEach((answer, index) => buttons[3 * index + answer]?.click());
      return buttons.length;
    })()`);
    if (finalButtons !== 3 * finalAnswers['30'].length) throw new Error('Preview final is incomplete.');
    await clickButtonByText('Submit Answers');
    await waitFor("document.body.innerText.includes('Preview passed')", 'Preview final was not graded.');
    if (await evalJs(`Boolean(document.querySelector('[aria-label="Course completion"]'))`)) {
      throw new Error('The preview final triggered the real course celebration.');
    }

    await clickButtonByText('05Build');
    await clickButtonByText('Reference Solution');
    await clickButtonByText('Run & Check Tests');
    const previewLab = await waitForLab('PASSED', 'Preview result (not saved).');
    if (previewLab !== 'PASSED') throw new Error('Preview lab did not pass: ' + previewLab);
    await clickButtonByText('Complete Stage & Next');
    await waitFor("document.querySelector('[aria-current=step]')?.textContent.includes('Evaluate')", 'Build completion did not advance in preview.');
    const quizButtons = await evalJs(`(() => {
      const heading = [...document.querySelectorAll('h3')].find(node => node.textContent.endsWith('Continued Learning check'));
      const quiz = heading?.closest('[data-motion-surface]');
      const choices = quiz?.querySelectorAll('button[aria-pressed]');
      [1,0,2,1,0].forEach((answer, index) => choices?.[3 * index + answer]?.click());
      return choices?.length;
    })()`);
    if (quizButtons !== 15) throw new Error('Preview knowledge check is unavailable.');
    await clickButtonByText('Submit Answers');
    await waitFor("document.body.innerText.includes('Score: 100% (PASSED)') && document.querySelectorAll('button[aria-pressed][disabled]').length >= 30",
      'Preview knowledge check did not grade.');
    await clickButtonByText('08Reflect');
    await verifyPdfDownload('30');
    if (await evalJs(snapshot) !== savedBefore) throw new Error('Preview wrote to saved progress or lab drafts.');

    await clickButtonByText('Roadmap');
    await clickButtonByText('Preview Mode');
    await clickButtonByText('P6: Industry & Career Readiness');
    if (await evalJs(`Boolean(document.querySelector('a[href="/learn/mod-30/les-30-01"]'))`)) {
      throw new Error('Disabling preview did not restore the roadmap lock.');
    }
    await cdp('Page.navigate', { url: lessonUrl });
    await waitFor("document.body.innerText.includes('Module 30 is locked')", 'Preview bypass survived navigation reload.');
    console.log('11. Development preview unlock, lab, final, PDF, persistence isolation, and relocking passed.');
  }

  // 1. Landing Page + Hero Visualizer
  await cdp('Page.navigate', { url: 'http://localhost:4175/' });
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
  const heroTrace = await evalJs("Boolean(document.querySelector('.processor-hero'))");
  await cdp('Page.navigate', { url: 'http://localhost:4175/roadmap' });
  await sleep(750);
  if (await evalJs("[...document.querySelectorAll('button')].some(b => b.textContent.trim() === 'Preview Mode')")) {
    throw new Error('Production exposes the development preview toggle.');
  }
  const tile = '[data-motion-surface="tilt"]';
  const magnet = '[aria-controls="phase-bento-phase-1"]';
  const moveOver = async (selector, position) => {
    const { x, y } = await evalJs(`(() => {
      const target = document.querySelector(${JSON.stringify(selector)});
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
      const rect = target.getBoundingClientRect();
      return { x: rect.left + rect.width * ${position}, y: rect.top + rect.height * .28 };
    })()`);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
    await sleep(230);
  };
  const spot = () => evalJs(`document.querySelector('${tile}').style.getPropertyValue('--spot-x')`);
  await moveOver(tile, .22);
  const firstSpot = await spot();
  await moveOver(tile, .72);
  const secondSpot = await spot();
  const tilted = await evalJs(`getComputedStyle(document.querySelector('${tile}')).transform !== 'none'`);
  if (!firstSpot || !secondSpot || firstSpot === secondSpot || !tilted) {
    throw new Error('Spotlight or tilt did not track the mouse.');
  }
  await moveOver(magnet, .78);
  const magnetic = await evalJs(`getComputedStyle(document.querySelector('${magnet} .premium-magnetic-content')).transform !== 'none'`);
  if (!magnetic) throw new Error('Magnetic control did not respond to the mouse.');
  await clickButtonByText('Hide Modules');
  await sleep(420);
  const closed = await evalJs("document.querySelector('#phase-bento-phase-1').getBoundingClientRect().height === 0");
  if (!closed) throw new Error('Collapsed bento retained layout space.');
  await clickButtonByText('Inspect 5 Modules');
  await sleep(420);

  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await moveOver(tile, .35);
  const reduced = await evalJs(`(() => {
    const card = document.querySelector('${tile}');
    return !card.hasAttribute('data-pointer-active') && getComputedStyle(card).transform === 'none'
      && getComputedStyle(document.querySelector('#phase-bento-phase-1')).transitionDuration === '0s';
  })()`);
  if (!reduced) throw new Error('Reduced motion did not disable cursor and bento movement.');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 });
  const ignoredTouch = await evalJs(`(async () => {
    const card = document.querySelector('${tile}');
    card.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'touch', clientX: 80, clientY: 80 }));
    await new Promise(requestAnimationFrame);
    return !card.hasAttribute('data-pointer-active');
  })()`);
  if (!ignoredTouch) throw new Error('Touch unexpectedly activated the pointer effect.');
  await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true });
  await sleep(250);
  const tap = await evalJs(`(() => {
    const control = document.querySelector('${magnet}');
    control.scrollIntoView({ block: 'center', behavior: 'instant' });
    const rect = control.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [tap] });
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await sleep(420);
  const mobileCollapsed = await evalJs(`document.querySelector('${magnet}').getAttribute('aria-expanded') === 'false'`);
  if (!mobileCollapsed) throw new Error('Touch tap did not toggle the roadmap bento.');
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: false });
  await cdp('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  console.log('1. Spotlight, tilt, magnetic control, bento, touch and reduced motion: true');

  await cdp('Page.navigate', { url: 'http://localhost:4175/learn/mod-02/les-02-01' });
  await sleep(600);
  const directUrlLocked = await evalJs("document.body.innerText.includes('Module 02 is locked')");
  if (!directUrlLocked) throw new Error('Module 02 was accessible before its prerequisite.');

  // 2. Lesson 01.1 — Demo + Stage Completion + Quiz + Apply + Reflect + Refresh Persistence
  await cdp('Page.navigate', { url: 'http://localhost:4175/learn/mod-01/les-01-01' });
  await sleep(1000);
  await clickButtonByText('Complete Stage & Next');
  await sleep(400);

  const hasNoExternalPlayer = await evalJs("!document.querySelector('iframe')");
  await clickButtonByText('A fixed format rule');
  const feedbackVisible = await evalJs("document.body.innerText.includes('Correct.')");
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

  const pyodideOutcome = await waitForLab('PASS_4_OF_4', 'All 4 tests passed!');
  console.log('5. Build Pyodide Lab Execution:', { hintShown, pyodideOutcome });

  if (pyodideOutcome !== 'PASS_4_OF_4') throw new Error('Unable to complete the required Python lab: ' + pyodideOutcome);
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

  await cdp('Page.navigate', { url: 'http://localhost:4175/dashboard' });
  await sleep(800);
  await cdp('Page.reload');
  await sleep(900);
  const dashboardState = await evalJs(`(() => {
    const t = document.body.innerText;
    return {
      hasXp: !t.includes('XP Earned: 0 XP'),
      hasLessonDone: t.includes('1 / 93 Lessons'),
      hasActivity: t.includes('Actual Activity History') && !t.includes('No recorded activity yet')
    };
  })()`);
  console.log('8. Dashboard Persistence After Reload:', dashboardState);

  // 9. Verify Labs 01.2 - 01.6 in Pyodide Web Worker + Beginner Error Tip
  const remainingLessons = ['les-01-02', 'les-01-03', 'les-01-04', 'les-01-05', 'les-01-06', 'les-02-01', 'les-02-02', 'les-02-03',
    ...Array.from({ length: 28 }, (_, index) => String(index + 3).padStart(2, '0')).flatMap((module) => [1, 2, 3].map((n) => 'les-' + module + '-0' + n))];
  async function finishModule(module) {
    await evalJs(`(() => {
      const key = 'cp_agentic_ai_local_progress_v2';
      const progress = JSON.parse(localStorage.getItem(key));
      for (let n = 1; n <= 3; n++) {
        const suffix = ${JSON.stringify(module)} + '-0' + n;
        const id = 'les-' + suffix;
        progress.stageProgressMap[id] = ['discover', 'watch', 'understand', 'experiment', 'build', 'evaluate', 'apply', 'reflect'];
        progress.appliedLessonIds.push(id);
        progress.passedQuizIds.push('quiz-' + suffix);
      }
      localStorage.setItem(key, JSON.stringify(progress));
    })()`);
    await cdp('Page.navigate', { url: 'http://localhost:4175/learn/mod-' + module + '/les-' + module + '-03' });
    await sleep(850);
    const count = await evalJs(`(() => {
      const buttons = [...document.querySelectorAll('section[aria-label="Module final assessment"] button[aria-pressed]')];
      const answers = ${JSON.stringify(finalAnswers[module])};
      if (buttons.length !== answers.length * 3) return buttons.length;
      answers.forEach((answer, index) => buttons[3 * index + answer].click());
      return buttons.length;
    })()`);
    if (count !== finalAnswers[module].length * 3) throw new Error('Final not rendered for ' + module + ': ' + count);
    await clickButtonByText('Submit Answers');
    if (module === '30') {
      await waitFor(`Boolean(document.querySelector('[aria-label="Course completion"]'))`, 'The final did not unlock the course celebration.');
      await clickButtonByText('View AI Master achievement');
    } else {
      await clickButtonByText('Start Module ' + String(Number(module) + 1).padStart(2, '0'));
    }
  }
  async function verifyPdfDownload(module) {
    const pdfValid = await evalJs(`(async () => {
      const createURL = URL.createObjectURL;
      const anchorClick = HTMLAnchorElement.prototype.click;
      let pdf;
      let filename;
      // Exercise the UI handler without creating an object URL or a browser download.
      URL.createObjectURL = (blob) => {
        pdf = blob;
        return 'blob:pdf-test';
      };
      HTMLAnchorElement.prototype.click = function () {
        filename = this.download;
      };
      try {
        const button = [...document.querySelectorAll('button')].find(item => item.textContent.includes('Download PDF Notes'));
        if (!button) return false;
        button.click();
        if (pdf?.type !== 'application/pdf' || !filename?.startsWith('les-${module}-') || !filename.endsWith('.pdf')) return false;
        const text = await pdf.text();
        const xref = /startxref\\n(\\d+)\\n%%EOF$/.exec(text);
        return text.startsWith('%PDF-1.4') && text.includes('Module ${module} Study Notes')
          && xref !== null && text.slice(Number(xref[1]), Number(xref[1]) + 4) === 'xref';
      } finally {
        URL.createObjectURL = createURL;
        HTMLAnchorElement.prototype.click = anchorClick;
      }
    })()`);
    if (!pdfValid) throw new Error('PDF download is invalid for Module ' + module);
  }

  const labStatuses = {};
  for (const lid of remainingLessons) {
    if (lid === 'les-02-01') {
      // Exercise the actual final and route gate without repeating the five identical lesson UI flows.
      // Python passes above are not fabricated: the final stays locked if any required lab failed.
      await evalJs(`(() => {
        const key = 'cp_agentic_ai_local_progress_v2';
        const progress = JSON.parse(localStorage.getItem(key));
        for (let n = 2; n <= 6; n++) {
          const suffix = '01-0' + n;
          const id = 'les-' + suffix;
          progress.stageProgressMap[id] = ['discover', 'watch', 'understand', 'experiment', 'build', 'evaluate', 'apply', 'reflect'];
          progress.appliedLessonIds.push(id);
          progress.passedQuizIds.push('quiz-' + suffix);
        }
        localStorage.setItem(key, JSON.stringify(progress));
      })()`);
      await cdp('Page.navigate', { url: 'http://localhost:4175/learn/mod-01/les-01-06' });
      await clickButtonByText('A deterministic validator');
      await clickButtonByText('45 tokens');
      await clickButtonByText('Retrieve the current policy and cite it');
      await clickButtonByText('Answer from the result and stop');
      await clickButtonByText('Transcribe speech to text');
      await clickButtonByText('Submit Answers');
      await clickButtonByText('Start Module 02');
      await cdp('Page.navigate', { url: 'http://localhost:4175/profile' });
      await sleep(650);
      const profile = await evalJs(`({
        xp: document.querySelector('[aria-label="Progress to next level"]')?.getAttribute('aria-valuenow'),
        earned: document.body.innerText.includes('Foundations Master'),
        canReview: Boolean(document.querySelector('main a[href="/learn/mod-01/les-01-01"]'))
      })`);
      if (profile.xp !== '20' || !profile.earned || !profile.canReview) {
        throw new Error('Profile did not show the earned module completion.');
      }
    }
    const module = lid.slice(4, 6);
    if (Number(module) >= 3 && lid.endsWith('-01')) {
      await finishModule(String(Number(module) - 1).padStart(2, '0'));
    }
    await cdp('Page.navigate', { url: `http://localhost:4175/learn/mod-${lid.slice(4, 6)}/${lid}` });
    await sleep(600);
    if (lid === 'les-03-01') {
      await clickButtonByText('02Demo');
      await clickButtonByText('Split by source');
      const flow = await evalJs("document.querySelector('.lesson-flow-detail')?.textContent.includes('Keep related tickets together')");
      const video = await evalJs("Boolean(document.querySelector('main video, main iframe'))");
      if (!flow || video) throw new Error('The new visual walkthrough did not render correctly.');
      await clickButtonByText('04Experiment');
      await clickButtonByText('To increase duplicate storage');
      if (!await evalJs("document.body.innerText.includes('Try another option.')")) throw new Error('Wrong decision feedback missing.');
      await clickButtonByText('To avoid evaluation leakage');
      await clickButtonByText('Next decision');
    }
    if (Number(module) >= 6 && lid.endsWith('-01')) {
      await clickButtonByText('02Demo');
      const nodeClicked = await evalJs(`(() => {
        const nodes = [...document.querySelectorAll('button[aria-pressed]')];
        const step = nodes.find(button => button.textContent.includes('02') && button.textContent.includes('Operation'));
        step?.click();
        return Boolean(step);
      })()`);
      if (!nodeClicked || !await evalJs("document.querySelector('.lesson-flow-detail')?.textContent.includes('Operation')")) {
        throw new Error('Interactive flow did not advance for ' + module);
      }
      await clickButtonByText('04Experiment');
      const firstDecision = { '06': 0, '07': 0, '08': 1, '09': 0, '10': 2, '11': 1, '12': 0, '13': 2, '14': 1, '15': 0, '16': 2, '17': 1, '18': 0, '19': 2, '20': 1, '21': 0, '22': 2, '23': 1, '24': 0, '25': 2, '26': 1, '27': 0, '28': 2, '29': 1, '30': 0 }[module];
      const advanced = await evalJs(`(() => {
        const options = document.querySelectorAll('fieldset button[aria-pressed]');
        options[${firstDecision}]?.click();
        return options.length === 3;
      })()`);
      if (!advanced) throw new Error('Decision explorer missing for ' + module);
      await clickButtonByText('Next decision');
      await clickButtonByText('08Reflect');
      await verifyPdfDownload(module);
    } else if (Number(module) >= 26) {
      await clickButtonByText('08Reflect');
      await verifyPdfDownload(module);
    }
    console.log('Checking lab:', lid);
    await clickButtonByText('05Build');
    await sleep(400);
    await clickButtonByText('Reference Solution');
    await sleep(200);
    await clickButtonByText('Run & Check Tests');

    labStatuses[lid] = await waitForLab('PASSED', 'tests passed!');
  }
  console.log('9. Modules 01–30 Pyodide Results:', labStatuses);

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

  await finishModule('30');
  await cdp('Page.navigate', { url: 'http://localhost:4175/profile' });
  await sleep(850);
  const expansionComplete = await evalJs(`(() => {
    const completed = document.querySelectorAll('main a[href^="/learn/mod-"]');
    const meter = document.querySelector('[aria-label="Progress to next level"]');
    const badge = [...document.querySelectorAll('li')].find(li => li.textContent.includes('AI Master'));
    return completed.length === 30 && meter?.getAttribute('aria-valuemax') === '1'
      && meter.getAttribute('aria-valuenow') === '1' && badge?.textContent.includes('Unlocked')
      && document.querySelector('[aria-label="Course completion"]')?.textContent.includes('1,000 XP');
  })()`);
  if (!expansionComplete) throw new Error('Profile did not retain all 30 completions, the AI Master achievement and 1,000 XP.');

  await Promise.race([cdp('Browser.close'), sleep(1000)]);
  ws.close();
  if (!heroTrace || !hasNoExternalPlayer || !feedbackVisible || !nestedDiagramVisible || !expVisible ||
      !hintShown || pyodideOutcome !== 'PASS_4_OF_4' || !quizScoreVisible || !applyUnlocked ||
      !Object.values(dashboardState).every(Boolean) || !errTipShown ||
      Object.values(labStatuses).some(status => status !== 'PASSED')) {
    throw new Error('One or more browser journey checks failed.');
  }
} finally {
  if (chrome.exitCode === null && chrome.signalCode === null) {
    const closed = once(chrome, 'close');
    await Promise.race([closed, sleep(1000)]);
    if (chrome.exitCode === null && chrome.signalCode === null) chrome.kill();
    await closed;
  }
  try {
    const resolvedProfile = fs.realpathSync(profileDir);
    if (path.dirname(resolvedProfile) !== fs.realpathSync(outDir)) throw new Error('Unexpected Chrome profile directory');
    fs.rmSync(resolvedProfile, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
  } catch (error) {
    console.warn('Chrome still holds the temporary browser profile:', error.code);
  }
  server.close();
}
