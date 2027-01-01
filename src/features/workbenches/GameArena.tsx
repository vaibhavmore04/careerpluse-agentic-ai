import { useRef, useState } from 'react';
import { ArrowRight, Check, FileSearch, Lightbulb, Network, RotateCcw, Sparkles, Swords, X } from 'lucide-react';
import { Button } from '@/components/ui/Primitives';
import { arenaLevels, type ArenaGame, type ArenaLevel } from './arenaLevels';
import { CoverCard } from './CoverCard';
import './gameArena.css';

const games = {
  architect: { title: 'Agent Architect', detail: 'Route requests through the right workflow blocks.', image: '/media/lab-covers/agent-architect.webp', Icon: Network },
  battle: { title: 'Prompt Battle', detail: 'Build a stronger prompt without running out of moves.', image: '/media/lab-covers/prompt-battle.webp', Icon: Swords },
  detective: { title: 'RAG Detective', detail: 'Investigate a case and pin only trustworthy evidence.', image: '/media/lab-covers/rag-detective.webp', Icon: FileSearch },
};
const difficulties = ['Beginner', 'Intermediate', 'Advanced'];
const tileTransfer = 'application/x-ai-arena-tile';

function ArenaRound({ game, level, onNext }: { game: ArenaGame; level: ArenaLevel; onNext?: () => void }) {
  const [placed, setPlaced] = useState<string[]>([]);
  const [chosenSlot, setChosenSlot] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hint, setHint] = useState(false);
  const [won, setWon] = useState(false);
  const [feedback, setFeedback] = useState('');
  const { Icon } = games[game];
  const spent = level.tiles.reduce((sum, tile) => sum + (placed.includes(tile.id) ? tile.cost ?? 0 : 0), 0);
  const filled = placed.filter(Boolean).length;

  function place(id: string, slot?: number) {
    const tile = level.tiles.find(item => item.id === id);
    if (!tile || won) return;
    if (level.slots) {
      const index = slot ?? chosenSlot ?? level.slots.findIndex((_, position) => !placed[position]);
      if (index < 0) {
        setFeedback('Choose a slot to replace, or clear a block first.');
        return;
      }
      const next = Array.from({ length: level.slots.length }, (_, position) => placed[position] === id ? '' : placed[position] ?? '');
      next[index] = id;
      setPlaced(next);
      setChosenSlot(null);
    } else {
      if (placed.includes(id)) return;
      if (level.budget !== undefined && spent + (tile.cost ?? 0) > level.budget) {
        setFeedback('That card costs too much. Remove a card to free up budget.');
        return;
      }
      setPlaced([...placed, id]);
    }
    setFeedback(`${tile.label} added.`);
  }

  function remove(index: number) {
    setPlaced(level.slots ? placed.map((id, position) => position === index ? '' : id) : placed.filter((_, position) => position !== index));
    setFeedback('Card removed.');
  }

  function retry() {
    setPlaced([]);
    setChosenSlot(null);
    setDragging(false);
    setHint(false);
    setWon(false);
    setFeedback('');
  }

  function check() {
    const matching = level.solution.filter((id, index) => level.slots ? placed[index] === id : placed.includes(id)).length;
    const success = matching === level.solution.length && filled === level.solution.length;
    setWon(success);
    if (success) {
      setFeedback(game === 'architect' ? 'Your workflow is ready to run.' : game === 'battle' ? 'Your prompt meets every requirement within budget.' : 'Case closed: your evidence supports the conclusion.');
    } else if (level.slots) {
      setFeedback(`${matching} of ${level.solution.length} blocks are in the right slots. Check the mission and rearrange your route.`);
    } else {
      setFeedback(`${matching} of ${level.solution.length} required cards are present. ${filled > matching ? 'Remove cards that do not support the mission.' : 'Find the missing pieces and try again.'}`);
    }
  }

  function dropHandlers(slot?: number) {
    return {
      onDragOver(event: React.DragEvent) {
        if (!won && event.dataTransfer.types.includes(tileTransfer)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'copy';
        }
      },
      onDrop(event: React.DragEvent) {
        const id = event.dataTransfer.getData(tileTransfer);
        if (!id) return;
        event.preventDefault();
        event.stopPropagation();
        setDragging(false);
        place(id, slot);
      },
    };
  }

  return (
    <div className="arena-round" data-game={game} data-dragging={dragging}>
      <div className="arena-scene">
        <img src={games[game].image} alt="" decoding="async" />
        <Icon size={32} aria-hidden="true" />
        <h4>{level.title}</h4>
        <p>{level.mission}</p>
      </div>
      <div className="arena-board">
        <div>
          <h5>{game === 'architect' ? 'Block library' : game === 'battle' ? 'Instruction deck' : 'Case files'}</h5>
          <p className="arena-instruction">
            {game === 'architect'
              ? 'Drag blocks to a slot, or tap a block to fill the next open slot. Tap a slot first to target it.'
              : game === 'battle'
                ? 'Drag or tap instructions to build your prompt. Each card uses part of your budget.'
                : 'Read the case files, then drag or tap useful evidence to pin it.'}
          </p>
          <div className="arena-tiles">
            {level.tiles.map(tile => (
              <button key={tile.id} type="button" className="arena-tile" draggable={!won}
                disabled={won || (!level.slots && placed.includes(tile.id))}
                data-placed={placed.includes(tile.id)}
                onClick={() => place(tile.id)}
                onDragStart={event => {
                  event.dataTransfer.setData(tileTransfer, tile.id);
                  event.dataTransfer.effectAllowed = 'copy';
                  setDragging(true);
                }}
                onDragEnd={() => setDragging(false)}>
                <strong>{tile.label}</strong>
                <span>{tile.detail}</span>
                {tile.cost !== undefined && <span className="arena-cost">Cost: {tile.cost}</span>}
              </button>
            ))}
          </div>
        </div>
        <div className="arena-destination" {...dropHandlers()}>
          <h5>{game === 'architect' ? 'Workflow route' : game === 'battle' ? 'Your prompt' : 'Evidence board'}</h5>
          {level.budget !== undefined ? <p className="arena-instruction">{spent} / {level.budget} budget used</p> : null}
          {level.slots ? (
            <ol className="arena-route">
              {level.slots.map((label, index) => {
                const card = level.tiles.find(tile => tile.id === placed[index]);
                return (
                  <li key={label} {...dropHandlers(index)} data-filled={Boolean(card)}>
                    <button type="button" className="arena-slot" disabled={won} aria-pressed={chosenSlot === index} onClick={() => setChosenSlot(index)}>
                      <span>{label}</span><strong>{card?.label ?? 'Add a block'}</strong>
                    </button>
                    {card && <button className="arena-remove" type="button" disabled={won} aria-label={`Remove ${card.label}`} onClick={() => remove(index)}><X size={17} /></button>}
                  </li>
                );
              })}
            </ol>
          ) : (
            <ul className="arena-pins">
              {placed.map((id, index) => (
                <li key={id}>
                  <strong>{level.tiles.find(tile => tile.id === id)?.label}</strong>
                  <button className="arena-remove" type="button" disabled={won} aria-label={`Remove ${level.tiles.find(tile => tile.id === id)?.label}`} onClick={() => remove(index)}><X size={17} /></button>
                </li>
              ))}
              {!filled && <li className="arena-placeholder">{game === 'battle' ? 'Add an instruction card' : 'Pin an evidence card'}</li>}
            </ul>
          )}
        </div>
      </div>
      <div className="arena-controls">
        <Button onClick={check} disabled={won || !filled}><Check size={16} /> {game === 'architect' ? 'Test route' : game === 'battle' ? 'Test prompt' : 'Submit evidence'}</Button>
        <Button variant="secondary" aria-expanded={hint} onClick={() => setHint(!hint)}><Lightbulb size={16} /> {hint ? 'Hide hint' : 'Hint'}</Button>
        <Button variant="ghost" onClick={retry}><RotateCcw size={16} /> Retry</Button>
      </div>
      {hint && <p className="arena-hint">{level.hint}</p>}
      <div className="arena-feedback" role="status" data-victory={won}>
        {won && <><Sparkles aria-hidden="true" /><strong>Victory!</strong></>}
        {feedback && <span>{feedback}</span>}
        {won && onNext && <Button variant="secondary" size="sm" onClick={onNext}>Next level <ArrowRight size={16} /></Button>}
      </div>
    </div>
  );
}

export function GameArena() {
  const [game, setGame] = useState<ArenaGame | null>(null);
  const [difficulty, setDifficulty] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastCard = useRef<HTMLButtonElement | null>(null);

  function open(id: ArenaGame, card: HTMLButtonElement) {
    lastCard.current = card;
    setDifficulty(0);
    setGame(id);
    requestAnimationFrame(() => heading.current?.focus());
  }

  function close() {
    setGame(null);
    lastCard.current?.focus();
  }

  return (
    <section className="game-arena" aria-labelledby="arena-title">
      <header>
        <h2 id="arena-title" className="text-2xl font-extrabold">AI Game Arena</h2>
        <p className="mt-1 text-sm text-ink-secondary">Optional practice. Play as a guest, with no effect on XP or course progress.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.keys(games) as ArenaGame[]).map(id => {
          const card = games[id];
          return (
            <CoverCard key={id} variant="arena" image={card.image} icon={card.Icon} title={card.title}
              description={card.detail} expanded={game === id} controls="arena-workspace"
              action={game === id ? 'Back to game' : 'Play'} onOpen={button => open(id, button)} />
          );
        })}
      </div>
      {game && (
        <div id="arena-workspace" className="arena-workspace">
          <div className="arena-workspace-bar">
            <h3 ref={heading} tabIndex={-1}>{games[game].title}</h3>
            <Button size="sm" variant="ghost" onClick={close}><X size={16} /> Close game</Button>
          </div>
          <div className="arena-difficulties" role="group" aria-label="Difficulty">
            {difficulties.map((label, index) => (
              <Button key={label} size="sm" variant={difficulty === index ? 'primary' : 'secondary'}
                aria-pressed={difficulty === index} onClick={() => setDifficulty(index)}>{label}</Button>
            ))}
          </div>
          <ArenaRound key={`${game}-${difficulty}`} game={game} level={arenaLevels[game][difficulty]}
            onNext={difficulty < difficulties.length - 1 ? () => setDifficulty(difficulty + 1) : undefined} />
        </div>
      )}
    </section>
  );
}
