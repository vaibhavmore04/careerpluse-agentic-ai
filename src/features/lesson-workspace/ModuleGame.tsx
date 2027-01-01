import { StudioModuleIcon } from './StudioAtlas';
import { useState, type DragEvent, type KeyboardEvent } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Bot, Check, CircleHelp, Flag, Gamepad2, RotateCw, ShieldAlert, Sparkles } from 'lucide-react';
import { Button, Card } from '@/components/ui/Primitives';
import { createBoard, directions, getOpenPorts, initialGameState, moduleGames, moveRobot, payload, stationIndex, type Direction, type GameMission } from './moduleGameEngine';

const controls = { N: ArrowUp, E: ArrowRight, S: ArrowDown, W: ArrowLeft };
const keys: Record<string, Direction> = { ArrowUp: 'N', ArrowRight: 'E', ArrowDown: 'S', ArrowLeft: 'W' };

function AgentWalkerArt() {
  return (
    <svg viewBox="0 0 40 40" className="h-8 w-8 drop-shadow-md" aria-hidden="true">
      <circle cx="20" cy="20" r="16" fill="#2563eb" stroke="#ffffff" strokeWidth="2.2" />
      <rect x="12" y="13" width="16" height="12" rx="4" fill="#e0f2fe" />
      <circle cx="16.5" cy="18.5" r="2" fill="#1e3a8a" />
      <circle cx="23.5" cy="18.5" r="2" fill="#1e3a8a" />
      <line x1="20" y1="6" x2="20" y2="11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="5" r="2.2" fill="#fbbf24" />
    </svg>
  );
}

function GameBoard({ module, mission, level, onNext }: { module: number; mission: GameMission; level: number; onNext: () => void }) {
  const board = createBoard(module, level);
  const [state, setState] = useState(() => initialGameState(board));
  const [hint, setHint] = useState(false);
  const positions = Array.from(board.tiles);
  const ports = getOpenPorts(board.gate, state.rotation);

  function step(direction: Direction) {
    setState(current => moveRobot(board, mission, current, direction));
  }
  function rotate() {
    setState(current => current.outcome !== 'playing' ? current : ({
      ...current, rotation: (current.rotation + 1) % 4, feedback: 'Conduit rotated. Match its openings to the route.',
    }));
  }
  function goTo(index: number) {
    const direction = (Object.keys(directions) as Direction[]).find(key => state.position + directions[key].offset === index);
    if (direction) step(direction);
  }
  function drop(event: DragEvent<HTMLButtonElement>, index: number) {
    if (event.dataTransfer.getData('text/plain') !== 'module-robot') return;
    event.preventDefault();
    goTo(index);
  }
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!keys[event.key]) return;
    event.preventDefault();
    step(keys[event.key]);
  }

  return (
    <div className="module-game-layout">
      <div className="module-game-field">
        <div className="module-game-meter">
          <span><Bot size={17} aria-hidden="true" /> Level {level + 1} of 2</span>
          <span>{Math.max(0, board.steps - state.moves)} moves left</span>
          {mission.mode === 'circuit' && <span>{state.powered ? 'Circuit powered' : 'Circuit offline'}</span>}
          {mission.mode === 'budget' && <span>{Math.max(0, payload(mission, state.collected) - (state.compressed ? 2 : 0))}/{board.capacity} units</span>}
        </div>
        <div className="module-board" role="group" aria-label="Robot game board" onKeyDown={onKeyDown}>
          {positions.map((tile, index) => {
            const station = stationIndex(tile);
            const completed = station >= 0 && Boolean(state.collected & (1 << station));
            const label = station >= 0 ? mission.stations[station][0] : tile === 'T' ? 'Rotate conduit' : tile === 'G' ? mission.goal : tile === '!' ? 'Rejected route' : tile === '#' ? 'Wall' : tile === 'S' ? 'Start' : 'Path';
            return (
              <button key={index} type="button" data-tile={tile} data-station={station} data-collected={completed}
                disabled={tile === '#'} tabIndex={tile === 'T' || index === state.position ? 0 : -1}
                aria-label={`Row ${Math.floor(index / 5) + 1}, column ${index % 5 + 1}: ${label}${completed ? ', collected' : ''}`}
                onClick={() => tile === 'T' ? rotate() : goTo(index)}
                onDragOver={event => event.preventDefault()} onDrop={event => drop(event, index)}>
                {station >= 0 && <span className="module-board-glyph" aria-hidden="true">{completed ? <Check size={20} /> : <><StudioModuleIcon module={module} /><small>{tile}</small></>}</span>}
                {tile === 'G' && <Flag size={23} aria-hidden="true" />}
                {tile === '!' && <ShieldAlert size={22} aria-hidden="true" />}
                {tile === 'T' && <svg className="module-conduit" viewBox="0 0 40 40" aria-hidden="true">
                  <circle cx="20" cy="20" r="6" fill="currentColor" />
                  {[...ports].map(port => <path key={port} d={{N:'M20 20V2',E:'M20 20H38',S:'M20 20V38',W:'M20 20H2'}[port]} stroke="currentColor" strokeWidth="5" strokeLinecap="round" />)}
                </svg>}
              </button>
            );
          })}
          <div className="module-robot" style={{ left: `${state.position % 5 * 20}%`, top: `${Math.floor(state.position / 5) * 20}%` }} aria-hidden="true">
            <div draggable onDragStart={event => event.dataTransfer.setData('text/plain', 'module-robot')}><AgentWalkerArt /></div>
          </div>
        </div>
        <div className="module-game-controls" aria-label="Robot movement">
          {(Object.keys(controls) as Direction[]).map(direction => {
            const Icon = controls[direction];
            return <Button key={direction} type="button" size="sm" variant="secondary" aria-label={`Move ${directions[direction].label.toLowerCase()}`} disabled={state.outcome !== 'playing'} onClick={() => step(direction)}><Icon size={17} aria-hidden="true" /></Button>;
          })}
        </div>
      </div>
      <div className="module-game-instructions">
        <h4>Field guide</h4>
        <ol>
          {mission.stations.map(([label, , cost], index) => (
            <li key={label} data-collected={Boolean(state.collected & (1 << index))}>
              <span>{state.collected & (1 << index) ? <Check size={14} /> : 'ABC'[index]}</span>
              {label}{mission.mode === 'budget' && ` · ${cost ?? 1} units`}
            </li>
          ))}
          <li><span><Flag size={14} /></span>{mission.goal}</li>
        </ol>
        <p>Use the arrow controls, keyboard in the board, or drag the robot one tile. Select the purple conduit to rotate it.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" aria-expanded={hint} onClick={() => setHint(!hint)}><CircleHelp size={15} aria-hidden="true" /> Hint</Button>
          <Button variant="ghost" size="sm" onClick={() => setState(initialGameState(board))}><RotateCw size={15} aria-hidden="true" /> Retry level</Button>
        </div>
        {hint && <p className="module-game-hint">{mission.mode === 'budget'
          ? 'Use the conduit before collecting the last item if the payload would overflow.'
          : mission.mode === 'circuit' ? 'Rotate and cross the conduit to power the destination. Then finish collecting the three components.'
          : mission.mode === 'route' ? 'Visit stations in A, B, C order. If the conduit blocks you, align both ends or find a detour.'
          : 'Collect A, B, and C in any order. The orange tile is a rejected route; look for a detour.'}</p>}
        <div className="module-game-feedback" data-outcome={state.outcome} role="status">
          {state.outcome === 'won' && <strong><Sparkles size={18} aria-hidden="true" /> {level === 0 ? 'Level cleared!' : 'Module Game complete!'}</strong>}
          <p>{state.feedback}</p>
        </div>
        {state.outcome === 'won' && level === 0 && <Button size="sm" onClick={onNext}>Next level <ArrowRight size={16} aria-hidden="true" /></Button>}
      </div>
    </div>
  );
}

export function ModuleGame({ module }: { module: number }) {
  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState(0);
  const mission = moduleGames[module];
  if (!mission) return null;
  return (
    <section id="module-game" aria-labelledby="module-game-title">
      <Card className="module-game-card" data-color={module % 6}>
        <header>
          <span className="module-game-icon"><Gamepad2 size={25} aria-hidden="true" /></span>
          <div>
            <p>Module Game · Optional revision · No XP</p>
            <h3 id="module-game-title">{mission.title}</h3>
          </div>
          <Button size="sm" variant={open ? 'secondary' : 'primary'} aria-expanded={open} aria-controls="module-game-play" onClick={() => setOpen(!open)}>
            {open ? 'Hide game' : 'Play game'}
          </Button>
        </header>
        <p>{mission.briefing}</p>
        <div id="module-game-play" hidden={!open}>
          {open && <GameBoard key={level} module={module} mission={mission} level={level} onNext={() => setLevel(1)} />}
        </div>
      </Card>
    </section>
  );
}
