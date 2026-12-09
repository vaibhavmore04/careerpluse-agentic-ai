export interface WorkerTestResult {
  name: string;
  passed: boolean;
  error?: string;
}

export interface PythonWorkerResponse {
  ok: boolean;
  stdout: string;
  testResults: WorkerTestResult[];
  error?: string;
  timedOut?: boolean;
}

const WORKER_SOURCE = `
let pyodideInstance = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js');
  pyodideInstance = await loadPyodide({
    indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
  });
  return pyodideInstance;
}

self.onmessage = async (event) => {
  const { code, tests } = event.data;
  const logs = [];
  try {
    const py = await ensurePyodide();
    py.setStdout({
      batched: (msg) => logs.push(msg),
    });
    self.postMessage({ ready: true });
    const globals = py.runPython('dict()');
    try {
      await py.runPythonAsync(code, { globals });
      const testResults = [];
      for (const test of tests) {
        try {
          await py.runPythonAsync(test.assertionCode, { globals });
          testResults.push({ name: test.name, passed: true });
        } catch (error) {
          testResults.push({ name: test.name, passed: false, error: String(error) });
        }
      }
      self.postMessage({ ok: true, stdout: logs.join('\\n'), testResults });
    } finally {
      globals.destroy();
    }
  } catch (err) {
    self.postMessage({
      ok: false,
      stdout: logs.join('\\n'),
      testResults: [],
      error: err && err.message ? err.message : String(err),
    });
  }
};
`;

export class IsolatedPythonRunner {
  private worker: Worker | null = null;
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private rejectCurrent: ((reason?: unknown) => void) | null = null;

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    this.worker = new Worker(url);
    URL.revokeObjectURL(url);
    return this.worker;
  }

  public stop(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    if (this.rejectCurrent) {
      this.rejectCurrent(new Error('Execution stopped by learner.'));
      this.rejectCurrent = null;
    }
  }

  public run(
    code: string,
    tests: Array<{ name: string; assertionCode: string }>,
    timeoutMs = 15000
  ): Promise<PythonWorkerResponse> {
    return new Promise((resolve) => {
      const worker = this.ensureWorker();

      this.rejectCurrent = () => {
        resolve({
          ok: false,
          stdout: '',
          testResults: [],
          error: 'Execution stopped cleanly in Web Worker.',
        });
      };

      const onTimeout = (loading: boolean) => {
        this.worker?.terminate();
        this.worker = null;
        this.rejectCurrent = null;
        resolve({
          ok: false,
          stdout: '',
          testResults: [],
          timedOut: true,
          error: loading
            ? 'Python could not load from the CDN. Check your connection and retry.'
            : `Execution timed out after ${timeoutMs / 1000}s (possible infinite loop). Worker terminated safely.`,
        });
      };
      this.timeoutId = setTimeout(() => onTimeout(true), 45000);

      worker.onmessage = (e: MessageEvent<PythonWorkerResponse | { ready: true }>) => {
        if (this.timeoutId) clearTimeout(this.timeoutId);
        if ('ready' in e.data) {
          this.timeoutId = setTimeout(() => onTimeout(false), timeoutMs);
          return;
        }
        this.timeoutId = null;
        this.rejectCurrent = null;
        resolve(e.data);
      };

      worker.onerror = (err) => {
        if (this.timeoutId) clearTimeout(this.timeoutId);
        this.timeoutId = null;
        this.rejectCurrent = null;
        this.worker?.terminate();
        this.worker = null;
        resolve({
          ok: false,
          stdout: '',
          testResults: [],
          error: err.message || 'Pyodide Web Worker failed to load.',
        });
      };

      worker.postMessage({ code, tests });
    });
  }
}

export function formatBeginnerPythonError(rawError: string): string {
  if (rawError.includes('IndentationError')) {
    return 'IndentationError: Python groups blocks using 4 spaces. Check that lines inside `def` or `if` align evenly.';
  }
  if (rawError.includes('SyntaxError')) {
    return 'SyntaxError: Look for a missing colon `:` at the end of `def`/`if`, unclosed parentheses `()`, or mismatched quotes.';
  }
  if (rawError.includes('NameError')) {
    return 'NameError: A variable or function name was used before being defined (check spelling and capitalization).';
  }
  if (rawError.includes('TypeError')) {
    return 'TypeError: An operation received the wrong data type (for example, adding a string to a number, or calling `None`).';
  }
  if (rawError.includes('AssertionError')) {
    return 'Test Failed: Your code ran without crashing, but returned a different value than the test case expected.';
  }
  return rawError;
}
