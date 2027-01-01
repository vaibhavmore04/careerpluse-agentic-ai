import { useState } from 'react';
import { CheckCircle2, CircleDot, FlaskConical, GripVertical, RotateCcw } from 'lucide-react';
import { Button, Card } from '@/components/ui/Primitives';
import type { Lesson } from '@content/schemas/curriculum';
import { getStudioStudy } from '@content/modules/studioStudy';
import { StudioModuleIcon } from './StudioAtlas';

type Game = NonNullable<ReturnType<typeof getStudioStudy>>['game'];

export function StudioGame({ game, module }: { game: Game; module: number }) {
  const [placed, setPlaced] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number>();
  const [dragging, setDragging] = useState(false);
  const complete = placed.length === game.steps.length;
  const available = game.steps.map((_, index) => index).sort((a, b) => (a + 2) % game.steps.length - (b + 2) % game.steps.length);

  function place(index: number) {
    if (placed.includes(index) || !Number.isInteger(index) || index < 0 || index >= game.steps.length) return;
    if (index === placed.length) {
      setPlaced(previous => [...previous, index]);
      setWrong(undefined);
    } else {
      setWrong(index);
    }
  }

  return (
    <Card className="studio-study studio-game studio-workflow p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3><FlaskConical size={20} aria-hidden="true" /> {game.title}</h3>
        <Button variant="ghost" size="sm" onClick={() => { setPlaced([]); setWrong(undefined); }}>
          <RotateCcw size={15} aria-hidden="true" /> Reset puzzle
        </Button>
      </div>
      <p>{game.scenario}</p>
      <p className="text-sm">Choose a card in order, or drag it into the next slot. This activity does not award XP.</p>
      <div className="studio-game-pool" aria-label="Available steps">
        {available.filter(index => !placed.includes(index)).map(index => (
          <button key={index} type="button" draggable
            onDragStart={event => {
              event.dataTransfer.setData('text/plain', String(index));
              event.dataTransfer.effectAllowed = 'move';
              setDragging(true);
            }}
            onDragEnd={() => setDragging(false)}
            onClick={() => place(index)}>
            <StudioModuleIcon module={module} />
            <span>{game.steps[index]}</span>
            <GripVertical size={15} aria-hidden="true" />
          </button>
        ))}
      </div>
      <ol className="studio-game-track" data-dragging={dragging} aria-label="Assembled workflow">
        {game.steps.map((step, index) => (
          <li key={step} data-placed={index < placed.length} data-next={index === placed.length}
            onDragOver={event => { if (index === placed.length) event.preventDefault(); }}
            onDrop={event => {
              event.preventDefault();
              setDragging(false);
              const value = event.dataTransfer.getData('text/plain');
              if (index === placed.length && /^\d+$/.test(value)) place(Number(value));
            }}>
            {index < placed.length ? <><CheckCircle2 size={16} aria-hidden="true" /> {step}</> : <><CircleDot size={16} aria-hidden="true" /> Step {index + 1}</>}
          </li>
        ))}
      </ol>
      <p role="status" className="studio-feedback" data-outcome={complete ? 'complete' : wrong !== undefined ? 'try-again' : undefined}>
        {complete ? `Puzzle complete. ${game.conclusion}` : wrong !== undefined
          ? `"${game.steps[wrong]}" needs an earlier step first. Next, look for: ${game.steps[placed.length]}.`
          : `${placed.length}/${game.steps.length} steps connected.`}
      </p>
    </Card>
  );
}

export function StudioConceptMap({ lesson }: { lesson: Lesson }) {
  const concepts = lesson.glossary.slice(0, 5);
  const [index, setIndex] = useState(0);
  const selected = concepts[index];
  if (!selected) return null;

  return (
    <Card className="studio-study p-4 sm:p-6">
      <h3>Lesson Concept Map</h3>
      <div className="studio-map">
        <strong>{lesson.title}</strong>
        <div role="group" aria-label="Concepts in this lesson">
          {concepts.map((concept, position) => (
            <button key={concept.term} type="button" aria-pressed={position === index} onClick={() => setIndex(position)}>{concept.term}</button>
          ))}
        </div>
      </div>
      <div className="studio-feedback" aria-live="polite">
        <p><strong>{selected.term}:</strong> {selected.simpleDefinition}</p>
        <p><strong>Example:</strong> {selected.everydayExample}</p>
      </div>
    </Card>
  );
}
