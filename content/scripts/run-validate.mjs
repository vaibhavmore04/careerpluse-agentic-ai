import { execSync } from 'node:child_process';
import { writeFileSync, rmSync, mkdirSync } from 'node:fs';

try {
  execSync('npx tsc -p tsconfig.validate.json', { stdio: 'inherit' });
  mkdirSync('.tmp-validate', { recursive: true });
  writeFileSync('.tmp-validate/package.json', '{"type":"commonjs"}');
  execSync('node .tmp-validate/content/scripts/validate-content.js', { stdio: 'inherit' });
} finally {
  rmSync('.tmp-validate', { recursive: true, force: true });
}
