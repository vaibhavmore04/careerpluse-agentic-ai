import type { Edge, Node } from '@xyflow/react';
import type { AgentNodeKind, RagDocument } from './workbenchData';

export interface PromptSimulationResult {
  output: string;
  analysis: {
    inputTokens: number;
    outputTokens: number;
    wordCount: number;
    formatDetected: 'JSON' | 'Bullets' | 'Prose';
    isValidJson: boolean;
    constraints: Array<{ label: string; met: boolean }>;
    temperatureNote: string;
  };
}

function extractTopicSnippet(text: string): string {
  const cleaned = text.trim().replace(/\s+/g, ' ');
  if (!cleaned) return 'your topic';
  return cleaned.length > 72 ? `${cleaned.slice(0, 72)}...` : cleaned;
}

export function simulatePromptRun(
  systemPrompt: string,
  userPrompt: string,
  temperature: number,
  maxTokens: number
): PromptSimulationResult {
  const sysLower = systemPrompt.toLowerCase();
  const userTrimmed = userPrompt.trim();
  const userLower = userTrimmed.toLowerCase();
  const inputTokens = Math.max(1, Math.ceil((systemPrompt.length + userPrompt.length) / 4));

  const wantsJson = sysLower.includes('json') || userLower.includes('json');
  const wantsBullets =
    sysLower.includes('bullet') || sysLower.includes('list') || userLower.includes('list');
  const wantsShort =
    sysLower.includes('short') ||
    sysLower.includes('concise') ||
    sysLower.includes('under 50 words') ||
    sysLower.includes('3 short sentences');
  const wantsSupport =
    sysLower.includes('customer') ||
    sysLower.includes('polite') ||
    userLower.includes('order') ||
    userLower.includes('refund') ||
    userLower.includes('faulty');
  const wantsFlashcard =
    sysLower.includes('flashcard') ||
    sysLower.includes('practice question') ||
    sysLower.includes('quiz');

  const amountMatch = userTrimmed.match(/(₹|\$|rs\.?\s?)\s?(\d[\d,]*)/i);
  const orderMatch = userTrimmed.match(/#(\d+)/);
  const amountVal = amountMatch ? Number(amountMatch[2].replace(/,/g, '')) : 499;
  const orderId = orderMatch ? `#${orderMatch[1]}` : '#4821';

  let rawOutput = '';
  let formatDetected: 'JSON' | 'Bullets' | 'Prose' = 'Prose';

  if (!userTrimmed) {
    rawOutput = 'Please enter a User Prompt so the simulator can generate a response.';
  } else if (wantsJson) {
    formatDetected = 'JSON';
    const itemMatch = userTrimmed.match(/for\s+([^.,\n]+)/i);
    const item = itemMatch ? itemMatch[1].trim() : extractTopicSnippet(userTrimmed);
    const category = userLower.includes('database') || userLower.includes('cloud')
      ? 'Infrastructure'
      : userLower.includes('travel') || userLower.includes('flight')
        ? 'Travel'
        : 'Operations';
    rawOutput = JSON.stringify(
      {
        item,
        amount_inr: amountVal,
        category,
        confidence: temperature <= 0.3 ? 'high' : 'varied',
      },
      null,
      2
    );
  } else if (wantsSupport) {
    rawOutput =
      temperature <= 0.35
        ? `Hello, we are sorry to hear about the issue with order ${orderId}. Based on our support policy, your item qualifies for a replacement or refund. Please share a quick photo so we can process it right away.`
        : `Hi there! Thanks for reaching out about order ${orderId}—we completely understand how frustrating a faulty item can be. We have flagged this for priority replacement and will send next steps to your email shortly!`;
  } else if (wantsFlashcard) {
    formatDetected = 'Bullets';
    const topic = extractTopicSnippet(userTrimmed.replace(/\?$/, ''));
    rawOutput =
      temperature <= 0.4
        ? `• Core idea: ${topic} connects trusted external context to a language model.\n• Why it matters: It reduces made-up facts and keeps answers auditable.\n• Key step: Retrieve matching chunks before generating the final reply.\n• Practice Question: Why do we cite source chunk IDs in a RAG answer?`
        : `• Think of ${topic} like an open-book exam where the model checks verified notes first.\n• Benefit: Fresh, private facts stay accurate without retraining the model.\n• Pitfall to avoid: Passing huge, noisy chunks dilutes the best evidence.\n• Practice Question: How does changing chunk overlap affect retrieval?`;
  } else if (wantsBullets) {
    formatDetected = 'Bullets';
    const topic = extractTopicSnippet(userTrimmed);
    rawOutput =
      temperature <= 0.35
        ? `• Context: Addressing "${topic}" with strict adherence to your instructions.\n• Mechanism: Combines structured reasoning with bounded, verifiable steps.\n• Takeaway: Clear constraints produce predictable outputs.`
        : `• Fresh angle on "${topic}": Treat the prompt like a clear API contract.\n• Flexibility: Higher temperature explores varied phrasing and analogies.\n• Guardrail: Always verify key claims before acting on generated text.`;
  } else {
    const topic = extractTopicSnippet(userTrimmed);
    if (temperature <= 0.3) {
      rawOutput = `Focused explanation for "${topic}": Think of an AI system like a chef following a recipe card—the system prompt is the rulebook, tools are the kitchen appliances, and memory is the notepad tracking what is already cooked.`;
    } else if (temperature <= 0.75) {
      rawOutput = `Balanced response for "${topic}": Imagine a helpful teammate with a reference manual and a calculator. Clear instructions guide their tone, while structured tools and memory keep every step grounded and consistent.`;
    } else {
      rawOutput = `Creative exploration of "${topic}": Picture an orchestra where the language model is the conductor, memory is the sheet music, and tools are the instruments—high temperature invites bold improvisation while constraints keep the melody coherent!`;
    }
  }

  // Respect maxTokens (approx 4 chars per token)
  const charBudget = Math.max(40, maxTokens * 4);
  const truncated = rawOutput.length > charBudget;
  const output = truncated ? `${rawOutput.slice(0, charBudget - 3)}...` : rawOutput;

  const words = output.trim() ? output.trim().split(/\s+/).length : 0;
  const outputTokens = Math.max(1, Math.ceil(output.length / 4));

  let isValidJson = false;
  if (wantsJson) {
    try {
      JSON.parse(output);
      isValidJson = true;
    } catch {
      isValidJson = false;
    }
  }

  const constraints = [
    { label: 'System role/instruction provided', met: systemPrompt.trim().length > 8 },
    ...(wantsJson ? [{ label: 'Valid JSON structure', met: isValidJson }] : []),
    ...(wantsShort ? [{ label: 'Concise length (<= 55 words)', met: words <= 55 }] : []),
    { label: `Within max_tokens budget (${maxTokens})`, met: !truncated },
  ];

  const temperatureNote =
    temperature <= 0.3
      ? 'Low temperature (0.0–0.3): Best for JSON, classification, and factual extraction.'
      : temperature <= 0.7
        ? 'Medium temperature (0.4–0.7): Balanced clarity and natural phrasing.'
        : 'High temperature (0.8–1.2): Creative wording, but higher risk of drifting from strict formats.';

  return {
    output,
    analysis: {
      inputTokens,
      outputTokens,
      wordCount: words,
      formatDetected,
      isValidJson,
      constraints,
      temperatureNote,
    },
  };
}

export interface AgentDebugIssue {
  severity: 'error' | 'warning';
  message: string;
}

export interface AgentTraceStep {
  stepNumber: number;
  nodeId: string;
  kind: AgentNodeKind;
  label: string;
  edgeId?: string;
  log: string;
}

export interface AgentSimulationReport {
  valid: boolean;
  issues: AgentDebugIssue[];
  steps: AgentTraceStep[];
}

export function isValidAgentConnection(
  sourceNode: Node | undefined,
  targetNode: Node | undefined,
  existingEdges: Edge[]
): { ok: boolean; reason?: string } {
  if (!sourceNode || !targetNode) return { ok: false, reason: 'Both nodes must exist.' };
  if (sourceNode.id === targetNode.id) {
    return { ok: false, reason: 'Self-loops on a single node are not allowed.' };
  }
  const duplicate = existingEdges.some(
    (e) => e.source === sourceNode.id && e.target === targetNode.id
  );
  if (duplicate) return { ok: false, reason: 'These two nodes are already connected.' };

  const sourceKind = (sourceNode.data?.kind as AgentNodeKind) ?? 'model';
  const targetKind = (targetNode.data?.kind as AgentNodeKind) ?? 'model';

  if (sourceKind === 'output') {
    return { ok: false, reason: 'Final Output is a terminal node and cannot connect forward.' };
  }
  if (targetKind === 'input') {
    return { ok: false, reason: 'User Input is an entry node and cannot receive incoming edges.' };
  }
  return { ok: true };
}

export function analyzeAndSimulateAgent(
  nodes: Node[],
  edges: Edge[],
  goal: string
): AgentSimulationReport {
  const issues: AgentDebugIssue[] = [];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const getKind = (n: Node): AgentNodeKind => (n.data?.kind as AgentNodeKind) ?? 'model';

  const inputNodes = nodes.filter((n) => getKind(n) === 'input');
  const modelNodes = nodes.filter((n) => getKind(n) === 'model');
  const outputNodes = nodes.filter((n) => getKind(n) === 'output');

  if (inputNodes.length === 0) {
    issues.push({ severity: 'error', message: 'Missing a User Input node to start the workflow.' });
  }
  if (modelNodes.length === 0) {
    issues.push({ severity: 'error', message: 'Missing a Model (LLM) node to reason and plan.' });
  }
  if (outputNodes.length === 0) {
    issues.push({ severity: 'error', message: 'Missing a Final Output node to return a reply.' });
  }

  // Reachability BFS from input nodes
  const visited = new Set<string>();
  const steps: AgentTraceStep[] = [];
  const queue: Array<{ nodeId: string; viaEdgeId?: string }> = inputNodes.map((n) => ({
    nodeId: n.id,
  }));

  const safeGoal = goal.trim() || 'Check order #4821 refund eligibility';

  while (queue.length > 0 && steps.length < 14) {
    const current = queue.shift()!;
    if (visited.has(current.nodeId)) continue;
    visited.add(current.nodeId);

    const node = nodeMap.get(current.nodeId);
    if (!node) continue;
    const kind = getKind(node);
    const label = String(node.data?.label ?? kind);

    const logByKind: Record<AgentNodeKind, string> = {
      input: `Received goal: "${safeGoal}"`,
      model: `Planned next action based on goal and available connected capabilities.`,
      rag: `Retrieved top policy chunks matching "${safeGoal.slice(0, 36)}".`,
      tools: `Executed deterministic API call -> { status: "verified", latencyMs: 42 }.`,
      memory: `Saved intermediate observations to session state (step ${steps.length + 1}/8).`,
      decision: `Verified evidence threshold & max_steps guardrail passed.`,
      output: `Formatted final grounded response for the user.`,
    };

    steps.push({
      stepNumber: steps.length + 1,
      nodeId: node.id,
      kind,
      label,
      edgeId: current.viaEdgeId,
      log: logByKind[kind],
    });

    for (const edge of edges) {
      if (edge.source === node.id && !visited.has(edge.target)) {
        queue.push({ nodeId: edge.target, viaEdgeId: edge.id });
      }
    }
  }

  const unreachable = nodes.filter((n) => !visited.has(n.id));
  if (unreachable.length > 0) {
    issues.push({
      severity: 'warning',
      message: `${unreachable.length} node(s) not connected to the main flow: ${unreachable
        .map((n) => String(n.data?.label ?? n.id))
        .join(', ')}.`,
    });
  }

  const reachedOutput = outputNodes.some((n) => visited.has(n.id));
  if (inputNodes.length > 0 && outputNodes.length > 0 && !reachedOutput) {
    issues.push({
      severity: 'error',
      message: 'No connected path reaches Final Output from User Input.',
    });
  }

  const hasToolOrRag = nodes.some((n) => {
    const k = getKind(n);
    return (k === 'tools' || k === 'rag') && visited.has(n.id);
  });
  if (!hasToolOrRag && issues.every((i) => i.severity !== 'error')) {
    issues.push({
      severity: 'warning',
      message: 'Tip: Connect a RAG Knowledge or Tools node so the agent can verify real data.',
    });
  }

  return {
    valid: issues.every((i) => i.severity !== 'error'),
    issues,
    steps,
  };
}

export interface RagChunk {
  id: string;
  docId: string;
  docTitle: string;
  text: string;
  score: number;
  matchedTerms: string[];
}

export interface RagPipelineResult {
  queryTerms: string[];
  allChunks: RagChunk[];
  retrievedChunks: RagChunk[];
  groundedAnswer: string;
  isGrounded: boolean;
}

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'what', 'when', 'where', 'which', 'who', 'how',
  'should', 'could', 'would', 'for', 'and', 'with', 'from', 'that', 'this', 'into',
  'about', 'does', 'can', 'many', 'per', 'our', 'your', 'in', 'on', 'to', 'of', 'a', 'an',
]);

export function runRagPipeline(
  docs: RagDocument[],
  query: string,
  chunkSize: number,
  chunkOverlap: number,
  topK: number,
  minScore: number
): RagPipelineResult {
  const safeSize = Math.max(40, chunkSize);
  const safeOverlap = Math.min(Math.max(0, chunkOverlap), Math.floor(safeSize * 0.6));
  const step = Math.max(15, safeSize - safeOverlap);

  const queryTerms = Array.from(
    new Set(
      query
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 2 && !STOP_WORDS.has(w))
    )
  );

  const allChunks: RagChunk[] = [];
  for (const doc of docs) {
    const content = doc.content.trim();
    if (!content) continue;
    let index = 0;
    let chunkNum = 1;
    while (index < content.length) {
      const slice = content.slice(index, index + safeSize).trim();
      if (slice) {
        const lower = slice.toLowerCase();
        const matchedTerms = queryTerms.filter((term) => lower.includes(term));
        const coverage = queryTerms.length ? matchedTerms.length / queryTerms.length : 0;
        const score = queryTerms.length
          ? Math.min(0.98, Number((0.08 + coverage * 0.88).toFixed(2)))
          : 0.15;

        allChunks.push({
          id: `${doc.id}#c${chunkNum}`,
          docId: doc.id,
          docTitle: doc.title,
          text: slice,
          score,
          matchedTerms,
        });
        chunkNum += 1;
      }
      if (index + safeSize >= content.length) break;
      index += step;
    }
  }

  allChunks.sort((a, b) => b.score - a.score);

  const retrievedChunks = allChunks
    .filter((c) => c.score >= minScore && c.matchedTerms.length > 0)
    .slice(0, topK);

  if (retrievedChunks.length === 0) {
    return {
      queryTerms,
      allChunks,
      retrievedChunks: [],
      isGrounded: false,
      groundedAnswer:
        'Not enough grounded evidence: None of the document chunks matched your query above the similarity threshold. Try lowering the threshold, editing the documents, or asking about policies in your corpus.',
    };
  }

  const citationSummary = retrievedChunks
    .map((c) => `"${c.text}" [${c.docTitle} • ${c.id}]`)
    .join(' ');

  return {
    queryTerms,
    allChunks,
    retrievedChunks,
    isGrounded: true,
    groundedAnswer: `Based on the retrieved documents: ${citationSummary}`,
  };
}
