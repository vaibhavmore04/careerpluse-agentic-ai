import type { Edge, Node } from '@xyflow/react';

export type WorkbenchToolId = 'prompt' | 'agent' | 'rag';
export type LearningMode = 'guided' | 'independent';

export interface ToolOverview {
  id: WorkbenchToolId;
  title: string;
  syllabusConnection: string;
  tagline: string;
  whatItIs: string;
  whyUseful: string;
  howItWorks: string;
  toneClass: string;
  tutorialSteps: string[];
  realWorldExample: string;
}

export const TOOL_OVERVIEWS: Record<WorkbenchToolId, ToolOverview> = {
  prompt: {
    id: 'prompt',
    title: 'Prompt Playground',
    syllabusConnection: 'Modules 03–04 • Prompting & LLMs',
    tagline: 'Practice writing clear AI instructions, tuning creativity, and comparing two prompts side by side.',
    whatItIs:
      'A safe sandbox for testing how system rules, user questions, and creativity (temperature) change an AI reply.',
    whyUseful:
      'Clear instructions turn vague AI guesses into predictable, structured answers your app can use.',
    howItWorks:
      'Your System Instruction sets the AI’s rules, your User Prompt asks the question, and Temperature controls how consistent or creative the simulated reply is.',
    toneClass: 'tone-lavender',
    tutorialSteps: [
      'Pick a template or edit the System Instruction (role + output format).',
      'Set Temperature low (0.0–0.3) for facts/JSON, or higher (0.7+) for ideas.',
      'Click Run Simulation and check the Output Analysis.',
    ],
    realWorldExample:
      'Support teams use low-temperature JSON prompts to extract order IDs and amounts from customer emails.',
  },
  agent: {
    id: 'agent',
    title: 'AI Agent Builder',
    syllabusConnection: 'Modules 08–10 • Agents & Tool Use',
    tagline: 'Connect AI steps visually, catch workflow bugs, and watch how an agent solves a task step by step.',
    whatItIs:
      'A visual flowchart where you connect Input, Model, Knowledge, Tools, Memory, Decision, and Output blocks.',
    whyUseful:
      'Real AI assistants do more than chat—they plan steps, look up data, and double-check rules before replying.',
    howItWorks:
      'Connect blocks from User Input through a Model and optional Tools/Knowledge, then press Play Trace to watch the simulated steps and spot missing links.',
    toneClass: 'tone-blue',
    tutorialSteps: [
      'Choose a sample workflow or click/drag blocks onto the canvas.',
      'Check the Graph Debugger for missing links or unconnected blocks.',
      'Click Play Trace or Step to watch data move through the workflow.',
    ],
    realWorldExample:
      'A helpdesk agent reads a ticket, searches company guides, checks order status via a tool, and drafts a reply.',
  },
  rag: {
    id: 'rag',
    title: 'RAG Playground',
    syllabusConnection: 'Modules 07 & 13 • Retrieval & RAG',
    tagline: 'Edit sample documents, split them into chunks, and see how AI answers questions using cited sources.',
    whatItIs:
      'A step-by-step Retrieval-Augmented Generation (RAG) simulator showing how AI searches your documents before answering.',
    whyUseful:
      'AI models do not know private company rules—searching trusted documents first stops the AI from guessing.',
    howItWorks:
      'Documents are split into smaller chunks, matched against your question by keyword similarity, and the best chunks are used to write a cited answer.',
    toneClass: 'tone-mint',
    tutorialSteps: [
      'Edit a sample document or add your own note on the left.',
      'Adjust Chunk Size and Overlap to see how text is split for search.',
      'Run a question to inspect similarity scores and [Source] citations.',
    ],
    realWorldExample:
      'HR assistants use RAG to answer leave-policy questions with exact policy citations instead of guessing.',
  },
};

export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  system: string;
  user: string;
  temp: number;
  maxTokens: number;
}

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'explainer',
    name: 'Beginner Explainer',
    description: 'Simple everyday analogy in 3 short sentences.',
    system: 'Explain AI concepts using simple everyday analogies in 3 short sentences.',
    user: 'Why do AI agents need memory and tools?',
    temp: 0.2,
    maxTokens: 160,
  },
  {
    id: 'json-extractor',
    name: 'Strict JSON Extractor',
    description: 'Deterministic structured output for app APIs.',
    system: 'Return ONLY valid JSON with keys: item, amount_inr, category.',
    user: 'Paid ₹499 for cloud vector database storage on 12 Jan.',
    temp: 0.0,
    maxTokens: 120,
  },
  {
    id: 'support-drafter',
    name: 'Support Reply Drafter',
    description: 'Polite, concise customer reply under 50 words.',
    system: 'Draft a polite, empathetic customer reply under 50 words based strictly on provided policy.',
    user: 'Order #4821 arrived 2 days ago and the charger is faulty.',
    temp: 0.4,
    maxTokens: 140,
  },
  {
    id: 'study-quiz',
    name: 'Study Flashcard Maker',
    description: 'Turns a topic into a bulleted Q&A study card.',
    system: 'Create 3 concise bullet points with one practice question for a beginner student.',
    user: 'What is Retrieval-Augmented Generation (RAG)?',
    temp: 0.6,
    maxTokens: 180,
  },
];

export type AgentNodeKind = 'input' | 'model' | 'rag' | 'tools' | 'memory' | 'decision' | 'output';

export interface AgentNodeMeta {
  kind: AgentNodeKind;
  label: string;
  shortDesc: string;
  accent: string;
}

export const AGENT_NODE_CATALOG: Record<AgentNodeKind, AgentNodeMeta> = {
  input: {
    kind: 'input',
    label: 'User Input',
    shortDesc: 'Captures the user goal and session context.',
    accent: 'border-sky-500/60 bg-sky-500/10',
  },
  model: {
    kind: 'model',
    label: 'Model (LLM)',
    shortDesc: 'Plans next steps, chooses tools, and drafts replies.',
    accent: 'border-violet-500/60 bg-violet-500/10',
  },
  rag: {
    kind: 'rag',
    label: 'RAG Knowledge',
    shortDesc: 'Retrieves relevant passages from trusted docs.',
    accent: 'border-emerald-500/60 bg-emerald-500/10',
  },
  tools: {
    kind: 'tools',
    label: 'Tools & APIs',
    shortDesc: 'Runs deterministic actions like DB lookups or calculators.',
    accent: 'border-amber-500/60 bg-amber-500/10',
  },
  memory: {
    kind: 'memory',
    label: 'Memory Store',
    shortDesc: 'Remembers conversation turns and tool results.',
    accent: 'border-cyan-500/60 bg-cyan-500/10',
  },
  decision: {
    kind: 'decision',
    label: 'Decision Gate',
    shortDesc: 'Checks if evidence is complete or enforces max_steps.',
    accent: 'border-rose-500/60 bg-rose-500/10',
  },
  output: {
    kind: 'output',
    label: 'Final Output',
    shortDesc: 'Validates and returns the grounded response.',
    accent: 'border-indigo-500/60 bg-indigo-500/10',
  },
};

export interface SampleWorkflow {
  id: string;
  name: string;
  description: string;
  nodes: Node[];
  edges: Edge[];
}

export const SAMPLE_WORKFLOWS: SampleWorkflow[] = [
  {
    id: 'support-triage',
    name: 'Support Triage Agent',
    description: 'Full agent with RAG policy lookup, Order API tool, Memory, and Decision gate.',
    nodes: [
      { id: 'input-1', position: { x: 20, y: 120 }, data: { label: 'User Input', kind: 'input' } },
      { id: 'model-1', position: { x: 200, y: 120 }, data: { label: 'Model (LLM)', kind: 'model' } },
      { id: 'rag-1', position: { x: 400, y: 20 }, data: { label: 'RAG Knowledge', kind: 'rag' } },
      { id: 'tools-1', position: { x: 400, y: 120 }, data: { label: 'Tools & APIs', kind: 'tools' } },
      { id: 'memory-1', position: { x: 400, y: 220 }, data: { label: 'Memory Store', kind: 'memory' } },
      { id: 'decision-1', position: { x: 600, y: 120 }, data: { label: 'Decision Gate', kind: 'decision' } },
      { id: 'output-1', position: { x: 780, y: 120 }, data: { label: 'Final Output', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'input-1', target: 'model-1' },
      { id: 'e2', source: 'model-1', target: 'rag-1' },
      { id: 'e3', source: 'model-1', target: 'tools-1' },
      { id: 'e4', source: 'model-1', target: 'memory-1' },
      { id: 'e5', source: 'rag-1', target: 'decision-1' },
      { id: 'e6', source: 'tools-1', target: 'decision-1' },
      { id: 'e7', source: 'memory-1', target: 'decision-1' },
      { id: 'e8', source: 'decision-1', target: 'output-1', label: 'Verified' },
    ],
  },
  {
    id: 'research-assistant',
    name: 'RAG Research Assistant',
    description: 'Simple, fast pipeline: Input → Model → RAG Knowledge → Final Output.',
    nodes: [
      { id: 'input-1', position: { x: 30, y: 110 }, data: { label: 'User Input', kind: 'input' } },
      { id: 'model-1', position: { x: 230, y: 110 }, data: { label: 'Model (LLM)', kind: 'model' } },
      { id: 'rag-1', position: { x: 440, y: 110 }, data: { label: 'RAG Knowledge', kind: 'rag' } },
      { id: 'output-1', position: { x: 650, y: 110 }, data: { label: 'Final Output', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'input-1', target: 'model-1' },
      { id: 'e2', source: 'model-1', target: 'rag-1' },
      { id: 'e3', source: 'rag-1', target: 'output-1' },
    ],
  },
  {
    id: 'debug-broken',
    name: 'Broken Graph (Debug Practice)',
    description: 'Has an ungrounded loop and a disconnected Tool node—fix it in the canvas!',
    nodes: [
      { id: 'input-1', position: { x: 30, y: 110 }, data: { label: 'User Input', kind: 'input' } },
      { id: 'model-1', position: { x: 230, y: 110 }, data: { label: 'Model (LLM)', kind: 'model' } },
      { id: 'tools-1', position: { x: 430, y: 210 }, data: { label: 'Tools & APIs', kind: 'tools' } },
      { id: 'output-1', position: { x: 640, y: 110 }, data: { label: 'Final Output', kind: 'output' } },
    ],
    edges: [
      { id: 'e1', source: 'input-1', target: 'model-1' },
      { id: 'e2', source: 'model-1', target: 'output-1' },
    ],
  },
];

export interface RagDocument {
  id: string;
  title: string;
  content: string;
}

export const DEFAULT_RAG_DOCS: RagDocument[] = [
  {
    id: 'doc-1',
    title: 'Leave Policy',
    content:
      'CareerPluse Leave Policy: Full-time interns receive 12 paid wellness days per calendar year. Unused wellness days do not carry forward to the next year, and requests over 3 days require manager approval.',
  },
  {
    id: 'doc-2',
    title: 'AI Security Standard',
    content:
      'CareerPluse AI Security Standard: Never place private LLM API keys in frontend Vite or Webpack bundles. Route all live model calls through authenticated Firebase Cloud Functions with rate limits.',
  },
  {
    id: 'doc-3',
    title: 'Agent Guardrails',
    content:
      'Agent Guardrails Policy: Every autonomous tool-calling loop must enforce max_steps <= 8 and require explicit human approval before destructive database writes or payment actions.',
  },
  {
    id: 'doc-4',
    title: 'RAG Grounding Guide',
    content:
      'RAG Grounding Guideline: Always attach source document titles and chunk IDs when answering policy questions so students and reviewers can audit every claim.',
  },
];

export const SAMPLE_RAG_QUERIES = [
  'How should API keys be handled in CareerPluse?',
  'How many wellness days do interns receive?',
  'What is the max_steps limit for agent loops?',
  'What is the office Wi-Fi password?',
];
