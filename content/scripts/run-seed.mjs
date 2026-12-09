import { execSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

try {
  execSync('npx tsc -p tsconfig.seed.json', { stdio: 'inherit' });
  mkdirSync('.tmp-seed', { recursive: true });
  writeFileSync('.tmp-seed/package.json', '{"type":"commonjs"}');
  execSync('node .tmp-seed/content/scripts/seed-emulator.js', { stdio: 'inherit' });
} finally {
  rmSync('.tmp-seed', { recursive: true, force: true });
}
