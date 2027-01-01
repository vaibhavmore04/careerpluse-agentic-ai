import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  Controls,
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
  type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Pause,
  Play,
  Plus,
  RotateCcw,
  StepForward,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Card, cn } from '@/components/ui/Primitives';
import {
  AGENT_NODE_CATALOG,
  SAMPLE_WORKFLOWS,
  type AgentNodeKind,
  type LearningMode,
} from './workbenchData';
import { analyzeAndSimulateAgent, isValidAgentConnection } from './workbenchSimulators';

const NODE_KINDS: AgentNodeKind[] = ['input', 'model', 'rag', 'tools', 'memory', 'decision', 'output'];
const DRAG_MIME = 'application/x-careerpluse-node-kind';

export function AgentBuilderTab({ mode }: { mode: LearningMode }) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(SAMPLE_WORKFLOWS[0].nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(SAMPLE_WORKFLOWS[0].edges);
  const [selectedNodeId, setSelectedNodeId] = useState<string>('model-1');
  const [targetNodeId, setTargetNodeId] = useState('');
  const [goal, setGoal] = useState('Check order #4821 refund eligibility');
  const [connectionAlert, setConnectionAlert] = useState<string | null>(null);
  const [activeWorkflowId, setActiveWorkflowId] = useState<string>(SAMPLE_WORKFLOWS[0].id);

  // Execution animation state
  const [playing, setPlaying] = useState(false);
  const [traceStep, setTraceStep] = useState(0);
  const flow = useRef<ReactFlowInstance<Node, Edge> | null>(null);

  const report = useMemo(() => analyzeAndSimulateAgent(nodes, edges, goal), [nodes, edges, goal]);

  const activeStepObj = traceStep > 0 ? report.steps[traceStep - 1] : undefined;
  const activeNodeId = activeStepObj?.nodeId;
  const activeEdgeId = activeStepObj?.edgeId;

  useEffect(() => {
    if (!playing) return;
    if (traceStep >= report.steps.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setTraceStep((prev) => prev + 1);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [playing, traceStep, report.steps.length]);

  const styledNodes = useMemo(
    () =>
      nodes.map((node) => {
        const isActive = node.id === activeNodeId;
        const isSelected = node.id === selectedNodeId;
        return {
          ...node,
          style: {
            borderRadius: '12px',
            padding: '8px 12px',
            fontSize: '12px',
            fontWeight: 700,
            border: isActive
              ? '2px solid #10b981'
              : isSelected
                ? '2px solid #e8b86d'
                : '1px solid rgba(148,163,184,0.45)',
            boxShadow: isActive
              ? '0 0 0 4px rgba(16, 185, 129, 0.25)'
              : isSelected
                ? '0 0 0 3px rgba(232, 184, 109, 0.2)'
                : undefined,
            background: 'rgb(var(--bg-elevated))',
            color: 'rgb(var(--text-primary))',
          },
        };
      }),
    [nodes, activeNodeId, selectedNodeId]
  );

  const styledEdges = useMemo(
    () =>
      edges.map((edge) => {
        const isActive = edge.id === activeEdgeId || playing;
        return {
          ...edge,
          animated: isActive,
          style: {
            stroke: edge.id === activeEdgeId ? '#10b981' : 'var(--lab-accent)',
            strokeWidth: edge.id === activeEdgeId ? 2.5 : 1.6,
          },
        };
      }),
    [edges, activeEdgeId, playing]
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      const sourceNode = nodes.find((n) => n.id === connection.source);
      const targetNode = nodes.find((n) => n.id === connection.target);
      const check = isValidAgentConnection(sourceNode, targetNode, edges);
      if (!check.ok) {
        setConnectionAlert(check.reason ?? 'Invalid connection.');
        return;
      }
      setConnectionAlert(null);
      setEdges((eds) => addEdge({ ...connection, id: `e-${Date.now()}` }, eds));
    },
    [nodes, edges, setEdges]
  );

  const addNodeToCanvas = (kind: AgentNodeKind, position?: { x: number; y: number }) => {
    const meta = AGENT_NODE_CATALOG[kind];
    const id = `${kind}-${Date.now().toString().slice(-4)}`;
    const offset = (nodes.length % 5) * 32;
    const newNode: Node = {
      id,
      position: position ?? { x: 180 + offset, y: 80 + offset },
      data: { label: meta.label, kind },
    };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNodeId(id);
    setConnectionAlert(null);
  };

  const loadWorkflow = (workflowId: string) => {
    const found = SAMPLE_WORKFLOWS.find((w) => w.id === workflowId);
    if (!found) return;
    setActiveWorkflowId(found.id);
    setNodes(found.nodes);
    setEdges(found.edges);
    setSelectedNodeId(found.nodes[0]?.id ?? '');
    setTraceStep(0);
    setPlaying(false);
    setConnectionAlert(null);
  };

  const deleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setNodes((prev) => prev.filter((n) => n.id !== selectedNodeId));
    setEdges((prev) => prev.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId));
    setSelectedNodeId('');
    setTraceStep(0);
    setPlaying(false);
  };

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);
  const selectedKind = (selectedNode?.data?.kind as AgentNodeKind) ?? 'model';
  const selectedMeta = AGENT_NODE_CATALOG[selectedKind];

  const exerciseComplete =
    report.valid &&
    report.steps.some((s) => s.kind === 'tools' || s.kind === 'rag') &&
    traceStep >= report.steps.length &&
    report.steps.length > 0;

  return (
    <div className="space-y-6">
      {mode === 'guided' && (
        <Card className="lab-stage-understand lab-surface border-line p-4 sm:p-5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink-primary">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Guided Exercise: Fix &amp; Run an Agent Workflow
            </div>
            <Badge variant={exerciseComplete ? 'emerald' : 'amber'}>
              {exerciseComplete ? 'Exercise Complete' : 'Try It'}
            </Badge>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong>Goal:</strong> Connect User Input to Model, then to a tool or document search, and finally to Output. Choose <strong>Run simulation</strong> to see what each block does.
          </p>
        </Card>
      )}

      {/* Workflow presets & palette */}
      <Card className="lab-stage-experiment lab-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-ink-secondary">Sample Workflows:</span>
            {SAMPLE_WORKFLOWS.map((wf) => (
              <button
                key={wf.id}
                type="button"
                onClick={() => loadWorkflow(wf.id)}
                className={cn(
                  'rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                  activeWorkflowId === wf.id
                    ? 'border-violet-500 bg-violet-500/15 text-ink-primary'
                    : 'border-line bg-surface-subtle text-ink-secondary hover:text-ink-primary'
                )}
              >
                {wf.name}
              </button>
            ))}
          </div>

          <Badge variant="amber">Simulated Architecture</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-line pt-3">
          <span className="text-xs font-bold text-ink-secondary">Drag or Click to Add Node:</span>
          {NODE_KINDS.map((kind) => {
            const meta = AGENT_NODE_CATALOG[kind];
            return (
              <button
                key={kind}
                type="button"
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData(DRAG_MIME, kind);
                  e.dataTransfer.effectAllowed = 'copy';
                }}
                onClick={() => addNodeToCanvas(kind)}
                className={cn(
                  'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold text-ink-primary transition-transform hover:-translate-y-0.5',
                  meta.accent
                )}
              >
                <Plus className="h-3 w-3" />
                {meta.label}
              </button>
            );
          })}
        </div>
      </Card>

      {connectionAlert && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300"
        >
          <span>Connection blocked: {connectionAlert}</span>
          <button type="button" onClick={() => setConnectionAlert(null)} className="underline">
            Dismiss
          </button>
        </div>
      )}

      <div className="lab-step-panels lab-agent-panels">
        {/* Canvas */}
        <Card className="lab-stage-experiment lab-stage-run lab-surface p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-1 items-center gap-2 min-w-0">
              <label htmlFor="agent-goal" className="text-xs font-bold text-ink-secondary shrink-0">
                Agent Goal:
              </label>
              <input
                id="agent-goal"
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full rounded-lg border border-line bg-surface-base px-2.5 py-1.5 text-xs text-ink-primary focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="lab-stage-run flex flex-wrap gap-1.5">
              <Button
                size="sm"
                disabled={!report.valid || report.steps.length === 0}
                onClick={() => {
                  if (traceStep >= report.steps.length) setTraceStep(0);
                  setPlaying((p) => !p);
                }}
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {playing ? 'Pause' : 'Run simulation'}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={!report.valid || report.steps.length === 0}
                onClick={() => {
                  setPlaying(false);
                  setTraceStep((s) => (s >= report.steps.length ? 1 : s + 1));
                }}
              >
                <StepForward className="h-3.5 w-3.5" /> Step
              </Button>
              <Button
                size="sm"
                aria-label="Reset execution trace"
                variant="ghost"
                onClick={() => {
                  setPlaying(false);
                  setTraceStep(0);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div
            onDragOver={(e) => {
              if (!e.dataTransfer.types.includes(DRAG_MIME)) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
            }}
            onDrop={(e) => {
              e.preventDefault();
              const kind = e.dataTransfer.getData(DRAG_MIME) as AgentNodeKind;
              if (!kind || !AGENT_NODE_CATALOG[kind]) return;
              const position = flow.current?.screenToFlowPosition({ x: e.clientX, y: e.clientY });
              addNodeToCanvas(kind, position);
            }}
            className="h-[320px] sm:h-[380px] w-full overflow-hidden lab-agent-canvas rounded-xl border border-line bg-surface-base"
          >
            <ReactFlow<Node, Edge>
              nodes={styledNodes}
              edges={styledEdges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={instance => { flow.current = instance; }}
              onNodeClick={(_, node) => setSelectedNodeId(node.id)}
              fitView
              deleteKeyCode={['Backspace', 'Delete']}
            >
              <Background />
              <Controls />
            </ReactFlow>
          </div>
          <p className="text-[11px] text-ink-muted">
            Tip: Drag nodes to rearrange, drag from a node handle to another to connect, or select a node/edge and press Delete.
          </p>
        </Card>

        {/* Inspector, Debugger & Logs */}
        <div className="space-y-4 min-w-0">
          <Card className="lab-stage-experiment lab-surface p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink-primary">Selected block</h3>
              {selectedNode && (
                <button
                  type="button"
                  onClick={deleteSelectedNode}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </div>
            {selectedNode ? (
              <div className="rounded-xl border border-line bg-surface-subtle p-3 text-xs space-y-1">
                <div className="font-bold text-ink-primary">{selectedMeta.label}</div>
                <p className="text-ink-secondary">{selectedMeta.shortDesc}</p>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">Click any node in the graph to inspect or remove it.</p>
            )}
          </Card>

          <details className="lab-stage-experiment lab-advanced">
            <summary>Connect blocks without dragging</summary>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label htmlFor="agent-target" className="text-sm">Connect selected block to</label>
              <select id="agent-target" className="min-w-0 rounded-lg border border-line bg-surface-base p-2 text-sm"
                value={targetNodeId} onChange={event => setTargetNodeId(event.target.value)}>
                <option value="">Choose a block</option>
                {nodes.filter(node => node.id !== selectedNodeId).map(node => <option key={node.id} value={node.id}>{String(node.data.label)} ({node.id})</option>)}
              </select>
              <Button size="sm" disabled={!selectedNode || !nodes.some(node => node.id === targetNodeId && node.id !== selectedNodeId)}
                onClick={() => onConnect({ source: selectedNodeId, target: targetNodeId, sourceHandle: null, targetHandle: null })}>Connect</Button>
            </div>
          </details>
          {/* Debugger Feedback */}
          <Card className="lab-stage-run lab-stage-result lab-surface p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink-primary">Workflow check</h3>
              <Badge variant={report.valid ? 'emerald' : 'rose'}>
                {report.valid ? 'Valid Graph' : 'Needs Fix'}
              </Badge>
            </div>
            {report.issues.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 p-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                All nodes connected cleanly with grounded capabilities!
              </div>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {report.issues.map((issue, idx) => (
                  <li
                    key={idx}
                    className={cn(
                      'flex items-start gap-2 rounded-lg p-2.5',
                      issue.severity === 'error'
                        ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                        : 'bg-amber-500/10 text-amber-800 dark:text-amber-300'
                    )}
                  >
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{issue.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* Execution Logs */}
          <Card className="lab-stage-run lab-stage-result lab-surface p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink-primary">Execution Logs</h3>
              <span className="font-mono text-[11px] text-ink-muted">
                {traceStep}/{report.steps.length} steps
              </span>
            </div>
            {traceStep === 0 ? (
              <p className="text-xs text-ink-muted">
                In Run, select <strong>Run simulation</strong> or <strong>Step</strong> to animate execution logs.
              </p>
            ) : (
              <div className="max-h-[210px] space-y-1.5 overflow-y-auto pr-1">
                {report.steps.slice(0, traceStep).map((step) => (
                  <div
                    key={step.nodeId}
                    className={cn(
                      'rounded-lg border p-2.5 text-xs transition-colors',
                      step.nodeId === activeNodeId
                        ? 'border-emerald-500/60 bg-emerald-500/10'
                        : 'border-line bg-surface-subtle'
                    )}
                  >
                    <div className="font-bold text-ink-primary">
                      {step.stepNumber}. {step.label}
                    </div>
                    <p className="mt-0.5 text-ink-secondary">{step.log}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
