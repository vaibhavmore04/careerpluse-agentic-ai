import { execSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const rulesOnly = process.argv.includes('--rules');
const tmpDir = path.join(root, rulesOnly ? '.tmp-rules-test' : '.tmp-test');

try {
  mkdirSync(tmpDir, { recursive: true });

  const bootstrapCode = `
const fs = require('fs');
const path = require('path');
const Module = require('module');
const ts = require('typescript');
const { JSDOM } = require('jsdom');

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'http://localhost/' });
global.window = dom.window;
global.document = dom.window.document;
Object.defineProperty(global, 'navigator', { value: dom.window.navigator, configurable: true });
global.HTMLElement = dom.window.HTMLElement;
global.Element = dom.window.Element;
global.Node = dom.window.Node;
global.localStorage = dom.window.localStorage;
global.sessionStorage = dom.window.sessionStorage;
global.fetch = global.fetch || (() => Promise.reject(new Error('fetch disabled')));

const rootDir = ${JSON.stringify(root)};
const tmpRoot = ${JSON.stringify(tmpDir)};

const origResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    request = path.join(rootDir, 'src', request.slice(2));
  } else if (request.startsWith('@content/')) {
    request = path.join(rootDir, 'content', request.slice(9));
  } else if (request === 'vitest') {
    return path.join(tmpRoot, 'vitest-shim.cjs');
  } else if (request === 'lucide-react') {
    return path.join(tmpRoot, 'lucide-shim.cjs');
  } else if (request === 'react-markdown') {
    return path.join(tmpRoot, 'markdown-shim.cjs');
  } else if (request === 'remark-gfm' || request === 'mermaid') {
    return path.join(tmpRoot, 'mermaid-shim.cjs');
  } else if (request === '@testing-library/jest-dom' || request.endsWith('.css')) {
    return path.join(tmpRoot, 'empty-css.cjs');
  }
  return origResolve.call(this, request, parent, isMain, options);
};

function compileTs(module, filename) {
  let source = fs.readFileSync(filename, 'utf8');
  source = source.replace(/import\\.meta\\.env/g, 'process.env');
  const out = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  return module._compile(out.outputText, filename);
}

require.extensions['.ts'] = compileTs;
require.extensions['.tsx'] = compileTs;
`;

  const shimCode = `
const nodeTest = require('node:test');
const assert = require('node:assert/strict');

function makeExpect(actual) {
  return {
    toBe(expected) { assert.strictEqual(actual, expected); },
    toEqual(expected) { assert.deepStrictEqual(actual, expected); },
    toHaveLength(len) { assert.strictEqual(actual.length, len); },
    toBeGreaterThan(n) { assert.ok(actual > n, actual + ' <= ' + n); },
    toBeLessThan(n) { assert.ok(actual < n, actual + ' >= ' + n); },
    toBeInTheDocument() {
      assert.ok(actual && actual.ownerDocument && actual.ownerDocument.body.contains(actual), 'Element not in document');
    },
  };
}

module.exports = {
  describe: nodeTest.describe,
  it: nodeTest.it,
  test: nodeTest.test,
  expect: makeExpect,
  beforeAll: nodeTest.before,
  afterAll: nodeTest.after,
  beforeEach: nodeTest.beforeEach,
};
`;

  const runner = rulesOnly
    ? `require(${JSON.stringify(path.join(root, 'tests/rules/firestore.rules.test.ts'))});`
    : `
const { cleanup } = require('@testing-library/react');
const nodeTest = require('node:test');
nodeTest.afterEach(() => cleanup());
require(${JSON.stringify(path.join(root, 'tests/unit/curriculum.test.ts'))});
require(${JSON.stringify(path.join(root, 'tests/unit/functions.test.ts'))});
require(${JSON.stringify(path.join(root, 'tests/unit/ui.test.tsx'))});
require(${JSON.stringify(path.join(root, 'tests/unit/simulation.test.tsx'))});
require(${JSON.stringify(path.join(root, 'tests/unit/roadmap.test.tsx'))});
require(${JSON.stringify(path.join(root, 'tests/unit/lessonWorkspace.test.tsx'))});
require(${JSON.stringify(path.join(root, 'tests/unit/gamification.test.tsx'))});
require(${JSON.stringify(path.join(root, 'tests/unit/simulatedTutor.test.ts'))});
require(${JSON.stringify(path.join(root, 'tests/unit/workbench.test.ts'))});
require(${JSON.stringify(path.join(root, 'tests/unit/odyssey.test.tsx'))});
`;

  writeFileSync(path.join(tmpDir, 'bootstrap.cjs'), bootstrapCode);
  writeFileSync(path.join(tmpDir, 'vitest-shim.cjs'), shimCode);
  writeFileSync(path.join(tmpDir, 'empty-css.cjs'), 'module.exports = {};');
  writeFileSync(
    path.join(tmpDir, 'lucide-shim.cjs'),
    'const React = require("react"); module.exports = new Proxy({}, { get: (_, prop) => (props) => React.createElement("span", { "data-icon": String(prop), className: props && props.className }) });'
  );
  writeFileSync(
    path.join(tmpDir, 'markdown-shim.cjs'),
    'const React = require("react"); module.exports = ({ children }) => React.createElement("div", null, children);'
  );
  writeFileSync(
    path.join(tmpDir, 'mermaid-shim.cjs'),
    'const fn = () => {}; module.exports = { __esModule: true, default: { initialize: fn, render: async () => ({ svg: "<svg></svg>" }) }, initialize: fn, render: async () => ({ svg: "<svg></svg>" }) };'
  );
  writeFileSync(path.join(tmpDir, 'run-all.cjs'), runner);

  execSync(
    `node --require "${path.join(tmpDir, 'bootstrap.cjs')}" --test "${path.join(tmpDir, 'run-all.cjs')}"`,
    { stdio: 'inherit' }
  );
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}
