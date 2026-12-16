// Stage replacement narration and captions without re-encoding the Module 01 visuals.
import { writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const scratch = resolve('.mvp-tools');
const requireTool = createRequire(join(scratch, 'package.json'));
const ffmpeg = process.env.COURSE_FFMPEG || join(scratch, 'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const { KokoroTTS } = await import(pathToFileURL(requireTool.resolve('kokoro-js')).href);
const narrator = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype: 'q8',
  device: 'cpu',
  local_files_only: true,
});

const sampleRate = 24000;
const scenes = [
  { start: 0, end: 5.8, lines: ['Welcome to Module One: AI and GenAI Foundations.', 'See how AI, machine learning, and deep learning connect.'] },
  { start: 5.8, end: 11.8, lines: ['Use rules for exact checks, classical machine learning for tables,', 'and deep learning for text and vision.'] },
  { start: 11.8, end: 17.8, lines: ['Language models predict tokens within a context window.', 'Multimodal AI connects text, images, and audio.'] },
  { start: 17.8, end: 24, lines: ['From spam filters and face unlock to AI agents,', 'see how systems make decisions, call tools, and check results.'] },
  { start: 24, end: 30, lines: ['Practice in six missions and browser Python labs.', 'Use the Simplicity Ladder to choose the right AI pattern.'] },
];

function ff(args, input) {
  const result = spawnSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
    input, maxBuffer: 8 * 1024 * 1024,
  });
  if (result.status !== 0) throw new Error(result.error?.message || result.stderr.toString());
  return result.stdout;
}

const rawAudio = ['-f', 's16le', '-ar', String(sampleRate), '-ac', '1'];
const stamp = (sample) => new Date(Math.round(sample / sampleRate * 1000)).toISOString().slice(11, 23);

// Find voiced windows while retaining a margin for quiet consonants.
function trimSpeech(pcm) {
  const window = sampleRate / 100;
  const samples = pcm.length / 2;
  let first = samples;
  let last = 0;
  for (let start = 0; start < samples; start += window) {
    const end = Math.min(samples, start + window);
    let energy = 0;
    for (let index = start; index < end; index++) {
      energy += pcm.readInt16LE(index * 2) ** 2;
    }
    if (Math.sqrt(energy / (end - start)) < 100) continue;
    first = Math.min(first, start);
    last = end;
  }
  if (!last) throw new Error('Generated narration is silent');
  const margin = sampleRate * 0.06;
  return pcm.subarray(Math.max(0, first - margin) * 2, Math.min(samples, last + margin) * 2);
}

const timeline = Buffer.alloc(30 * sampleRate * 2);
let captions = 'WEBVTT\n\nSTYLE\n::cue { color: #f4f8ff; background-color: rgba(11, 16, 32, 0.88); }\n\n';
for (const { start, end, lines } of scenes) {
  const clips = [];
  for (const line of lines) {
    const speech = await narrator.generate(line, { voice: 'af_heart', speed: 1 });
    clips.push(trimSpeech(ff(['-f', 'wav', '-i', 'pipe:0', ...rawAudio, 'pipe:1'], Buffer.from(speech.toWav()))));
  }

  const edge = Math.round(sampleRate * 0.14);
  const gap = Math.round(sampleRate * 0.17);
  const budget = Math.round((end - start) * sampleRate) - 2 * edge - gap;
  const speed = clips.reduce((sum, clip) => sum + clip.length / 2, 0) / budget;
  let cursor = Math.round(start * sampleRate) + edge;

  for (const [index, clip] of clips.entries()) {
    const fitted = speed > 1
      ? ff([...rawAudio, '-i', 'pipe:0', '-af', `atempo=${(speed * 1.04).toFixed(5)}`, ...rawAudio, 'pipe:1'], clip)
      : clip;
    const cueEnd = cursor + fitted.length / 2;
    if (cueEnd > Math.round(end * sampleRate) - edge) {
      throw new Error(`Narration overruns scene ending at ${end}s`);
    }
    fitted.copy(timeline, cursor * 2);
    captions += `${stamp(cursor)} --> ${stamp(cueEnd)} line:88% position:50% align:center\n${lines[index]}\n\n`;
    cursor = cueEnd + gap;
  }
}

const input = resolve('public/media/mod-01-intro.mp4');
const output = join(scratch, 'mod-01-intro-synced.mp4');
ff(['-i', input, ...rawAudio, '-i', 'pipe:0', '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'copy', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', output], timeline);
writeFileSync(join(scratch, 'mod-01-intro-synced.en.vtt'), captions);
console.log(captions);
