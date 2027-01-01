import Editor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor/editor/editor.api.js';
import 'monaco-editor/languages/definitions/python/register.js';

globalThis.MonacoEnvironment = {
  getWorker: () => new Worker(new URL('./pythonEditor.worker.ts', import.meta.url), { type: 'module' }),
};

loader.config({ monaco });

export default Editor;
