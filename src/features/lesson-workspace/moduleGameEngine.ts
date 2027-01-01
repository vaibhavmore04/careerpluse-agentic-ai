import { extendedModuleGames } from './moduleGameContent';

export type Direction = 'N' | 'E' | 'S' | 'W';

const BASE_PORTS: Record<'straight' | 'corner', Direction[]> = {
  straight: ['N', 'S'],
  corner: ['N', 'E'],
};

const ORDER: Direction[] = ['N', 'E', 'S', 'W'];

export function getOpenPorts(kind: keyof typeof BASE_PORTS, rotation: number): Set<Direction> {
  const base = BASE_PORTS[kind];
  const shift = ((rotation % 4) + 4) % 4;
  return new Set(base.map((d) => ORDER[(ORDER.indexOf(d) + shift) % 4]));
}

export type Station = readonly [label: string, explanation: string, cost?: number];
export interface GameMission {
  title: string;
  briefing: string;
  stations: readonly [Station, Station, Station];
  rejection: string;
  goal: string;
  takeaway: string;
  mode: 'route' | 'collect' | 'budget' | 'circuit';
}

export const moduleGames: Readonly<Record<number, GameMission>> = {
  ...extendedModuleGames,
  1: {
    title: 'The AI Sorting Lab',
    briefing: 'Deliver a clinic request to the review bay. Pick up the correct result at each station: a fixed rule, a learned classification, and a generated draft.',
    stations: [
      ['Format rule', 'The format rule checks the ID without training or prediction.'],
      ['Learned classifier', 'The trained classifier predicts a category from patterns in examples.'],
      ['Draft generator', 'The generator composes a new response for review; it does not verify it.'],
    ],
    rejection: 'An unreviewed draft cannot be auto-sent. Bring it to Human review instead.',
    goal: 'Human review',
    takeaway: 'Rules, learned classifiers, and generators solve different problems. Review the draft before taking action.',
    mode: 'route',
  },
};

export const gameBoards = [
  ['ST.#!', '#.A.B', '...#.', '.##..', '..C.G'],
  ['A...B', '.#.#.', 'S.T..', '#.#C.', '!#..G'],
  ['S..A#', '##.#B', '!.T..', '.#.#.', 'C...G'],
  ['S..#B', '.#.T.', 'A.#..', '..C..', '!...G'],
  ['!.A.S', '.###.', '..T.B', '.#.#.', 'C...G'],
  ['SA..!', '.##..', '..T.B', '.#.#.', 'C...G'],
] as const;

export const directions: Record<Direction, { offset: number; label: string; opposite: Direction }> = {
  N: { offset: -5, label: 'Up', opposite: 'S' },
  E: { offset: 1, label: 'Right', opposite: 'W' },
  S: { offset: 5, label: 'Down', opposite: 'N' },
  W: { offset: -1, label: 'Left', opposite: 'E' },
};

export function createBoard(module: number, level: number) {
  const index = (module - 1 + level * 3) % gameBoards.length;
  // The advanced scenario moves the goal, checkpoints, and conduit together.
  const tiles = gameBoards[index].join('');
  return { tiles, start: tiles.indexOf('S'), steps: level === 0 ? 25 : 21, capacity: level === 0 ? 9 : 7, gate: index === 0 ? 'corner' : 'straight' } as const;
}

export type Board = ReturnType<typeof createBoard>;
export interface GameState {
  position: number;
  moves: number;
  collected: number;
  rotation: number;
  compressed: boolean;
  powered: boolean;
  outcome: 'playing' | 'lost' | 'won';
  feedback: string;
}
export const initialGameState = (board: Board): GameState => ({
  position: board.start,
  moves: 0,
  collected: 0,
  rotation: 0,
  compressed: false,
  powered: false,
  outcome: 'playing',
  feedback: 'Move the robot to a station. The review bay only opens when the mission objective is satisfied.',
});

export const stationIndex = (tile: string) => 'ABC'.indexOf(tile);
export const payload = (mission: GameMission, collected: number) =>
  mission.stations.reduce((sum, [, , cost], index) => sum + (collected & (1 << index) ? cost ?? 1 : 0), 0);

export function moveRobot(board: Board, mission: GameMission, state: GameState, direction: Direction): GameState {
  if (state.outcome !== 'playing') return state;
  const { offset, opposite } = directions[direction];
  const position = state.position + offset;
  const tile = board.tiles[position];
  const report = (feedback: string) => ({ ...state, feedback });
  if (!tile || (direction === 'E' && state.position % 5 === 4) || (direction === 'W' && state.position % 5 === 0) || tile === '#') {
    return report('Blocked route. Try an open neighboring tile.');
  }
  const ports = getOpenPorts(board.gate, state.rotation);
  if ((tile === 'T' && !ports.has(opposite)) || (board.tiles[state.position] === 'T' && !ports.has(direction))) {
    return report('The conduit does not connect in that direction. Rotate it to align its openings.');
  }
  if (tile === '!') return report(mission.rejection);
  if (tile === 'G' && mission.mode === 'circuit' && !state.powered) return report('Connect and cross the conduit to power the destination first.');
  if (tile === 'G' && state.collected !== 7) return report('The destination needs all three station results first.');
  const index = stationIndex(tile);
  const alreadyCollected = index >= 0 && Boolean(state.collected & (1 << index));
  let collected = state.collected;
  let feedback = 'Route open. Continue to the next station.';
  if (index >= 0 && !alreadyCollected) {
    if (mission.mode === 'route' && collected !== (1 << index) - 1) {
      feedback = 'Prerequisite missing. Visit earlier stations before this one.';
    } else {
      collected |= 1 << index;
      feedback = mission.stations[index][1];
    }
  }
  const moves = state.moves + 1;
  const powered = state.powered || (mission.mode === 'circuit' && board.tiles[state.position] === 'T');
  if (powered && !state.powered) feedback = 'Circuit connected. The destination is now powered.';
  const compressed = state.compressed || (mission.mode === 'budget' && tile === 'T');
  if (compressed && !state.compressed) feedback = 'Conduit enabled compact encoding: payload capacity effectively increases by two units.';
  if (mission.mode === 'budget' && payload(mission, collected) - (compressed ? 2 : 0) > board.capacity) {
    return { ...state, feedback: 'That item would exceed the payload budget. Visit the conduit to enable compact encoding, or retry.' };
  }
  if (tile === 'G') return { ...state, position, moves, outcome: 'won', feedback: mission.takeaway };
  return {
    ...state, position, moves, collected, compressed, powered,
    outcome: moves >= board.steps ? 'lost' : 'playing',
    feedback: moves >= board.steps ? 'Move budget used up. Retry and plan a shorter route.' : feedback,
  };
}

