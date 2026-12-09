// Install the standalone media tools as described in docs/VIDEO_PRODUCTION.md.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = process.cwd();
const scratch = resolve('.mvp-tools');
const requireTool = createRequire(join(scratch, 'package.json'));
const ffmpeg = process.env.COURSE_FFMPEG || join(scratch, 'node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe');
const { KokoroTTS } = await import(pathToFileURL(requireTool.resolve('kokoro-js')).href);
const narrator = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', {
  dtype: 'q8',
  device: 'cpu',
});
mkdirSync('public/media', { recursive: true });
copyFileSync(process.env.COURSE_FONT || 'C:/Windows/Fonts/segoeui.ttf', join(scratch, 'font.ttf'));

const scenes = [
  ['Welcome to CareerPluse', ['Learn by doing', 'Generative AI', 'Agentic AI'], [
    'Welcome to Career Plus, the practical learning program in generative and agentic AI from Heal Bharat Services.',
    'Start with everyday examples, then turn the ideas into working code. You can follow the first two modules without buying access to a model.',
  ]],
  ['Generative AI creates', ['Prompt', 'Model', 'New content'], [
    'Generative AI produces new content from a prompt. Ask for a customer support draft and a language model generates a useful starting point.',
    'That draft is not proof that the facts are right. Check names, policies, and numbers against reliable sources before you send it.',
  ]],
  ['Agentic AI takes steps', ['Set a goal', 'Use a tool', 'Check results'], [
    'Agentic AI can pursue a goal in several steps. An agent might look up an order, check the result, and draft the next action.',
    'Give it only the tools it needs. Set a stop limit, and require a person to approve actions that affect a customer.',
  ]],
  ['Practice with Python', ['Clean records', 'Async calls', 'Validate JSON'], [
    'In the Python module, you will normalize messy records, run independent asynchronous lookups, and validate data that looks like an API response.',
    'The browser labs use small fixtures and tests, so you can see why an answer works without needing paid credentials.',
  ]],
  ['Start with Foundations', ['Study notes', 'Labs and quizzes', 'Track progress'], [
    'Use the study notes to review key terms. Then complete a lab and a quiz, and write down where you would use the technique.',
    'Open the roadmap and start with AI and generative AI foundations. Then move on to Python for AI development.',
  ]],
];

function ff(args) {
  const run = spawnSync(ffmpeg, ['-hide_banner', '-y', ...args], { cwd: scratch, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(run.error?.message || run.stderr);
  return run.stderr;
}

function stamp(seconds) {
  return new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23);
}

let elapsed = 0;
let vtt = 'WEBVTT\n\n';
const clips = [];
for (const [i, [title, labels, phrases]] of scenes.entries()) {
  let duration = 0;
  const audioFiles = [];
  for (const [j, phrase] of phrases.entries()) {
    const file = `voice-${i}-${j}.wav`;
    const speech = await narrator.generate(phrase, { voice: 'af_heart', speed: 0.87 });
    const wav = Buffer.from(speech.toWav());
    writeFileSync(join(scratch, file), wav);
    // Read PCM length from the file itself (ffmpeg consumes the same WAV).
    const dataOffset = wav.indexOf('data') + 4;
    const length = wav.readUInt32LE(dataOffset) / wav.readUInt32LE(28);
    const start = elapsed + duration;
    duration += length;
    const words = phrase.split(' ');
    const cut = Math.ceil(words.length / 2);
    vtt += `${stamp(start)} --> ${stamp(elapsed + duration)}\n${words.slice(0, cut).join(' ')}\n${words.slice(cut).join(' ')}\n\n`;
    audioFiles.push(`file '${file}'`);
  }
  writeFileSync(join(scratch, 'audio.txt'), audioFiles.join('\n'));
  duration = Math.ceil(Math.max(19, duration + 0.65) * 24) / 24;
  const ink = ['0x8CEBDE', '0xAD9DFF', '0xFFD099', '0x89CBFF', '0x94EFAB'][i];
  const filters = [
    'drawgrid=w=64:h=64:t=1:c=0x273552@0.36',
    'drawbox=x=84:y=116:w=1112:h=488:c=0x17243A:t=fill',
    `drawbox=x=84:y=116:w=9:h=488:c=${ink}:t=fill`,
    `drawtext=fontfile=font.ttf:text=CAREERPLUSE:x=131:y=155:fontsize=25:fontcolor=${ink}`,
    `drawtext=fontfile=font.ttf:text='${title}':x=128:y=222+24*exp(-4*t):fontsize=66:fontcolor=white`,
  ];
  for (const [j, label] of labels.entries()) {
    const x = 132 + j * 348;
    const delay = 0.65 + j * 1.1;
    filters.push(`drawbox=x=${x}:y=378:w=310:h=104:c=0x273958:t=fill:enable='gte(t,${delay})'`);
    filters.push(`drawtext=fontfile=font.ttf:text='${label}':x=${x + 20}:y=412:fontsize=28:fontcolor=white:enable='gte(t,${delay})'`);
  }
  filters.push(`drawtext=fontfile=font.ttf:text='●':x=132+1000*t/${duration}:y=526:fontsize=23:fontcolor=${ink}`);
  filters.push('fade=t=in:st=0:d=0.35');
  const clip = `scene-${i}.mp4`;
  ff(['-f', 'lavfi', '-i', 'color=c=0x0A1324:s=1280x720:r=24', '-f', 'concat', '-safe', '0', '-i', 'audio.txt',
    '-vf', filters.join(','), '-af', 'apad', '-t', String(duration), '-c:v', 'libx264', '-preset', 'fast',
    '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '48000', '-b:a', '96k', clip]);
  clips.push(`file '${clip}'`);
  elapsed += duration;
}
if (elapsed < 90 || elapsed > 120) throw new Error(`Duration out of range: ${elapsed}s`);
writeFileSync(join(scratch, 'video.txt'), clips.join('\n'));
ff(['-f', 'concat', '-safe', '0', '-i', 'video.txt', '-c', 'copy', '-movflags', '+faststart', resolve(root, 'public/media/course-introduction.mp4')]);
writeFileSync('public/media/course-introduction.en.vtt', vtt);
console.log(`Rendered introduction: ${elapsed.toFixed(2)} seconds.`);

