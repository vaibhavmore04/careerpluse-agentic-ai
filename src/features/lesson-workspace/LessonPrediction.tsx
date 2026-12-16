import { ArrowRight, FlaskConical } from 'lucide-react';
import { getLessonPrediction } from '@content/modules/lessonPredictions';
import { Badge, Button, Card } from '@/components/ui/Primitives';

export function LessonPrediction({ lessonId, selected, onSelect }: {
  lessonId: string;
  selected?: number;
  onSelect: (choice: number) => void;
}) {
  const prediction = getLessonPrediction(lessonId);
  if (!prediction) return null;
  const { prompt, correctIndex, options, explanation } = prediction;
  return (
    <Card interaction="spotlight" reveal className="space-y-4 border-violet-500/30 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-2 text-base font-bold text-ink-primary">
          <FlaskConical className="h-5 w-5 text-violet-500" /> Interactive demonstration
        </h3>
        <Badge variant="violet">Prediction challenge</Badge>
      </div>
      <div className="learning-flow grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <p className="rounded-xl border border-line bg-surface-subtle p-3 text-sm text-ink-secondary">{prompt}</p>
        <ArrowRight aria-hidden="true" className="h-4 w-4 rotate-90 text-violet-500 sm:rotate-0" />
        <div className="flex flex-wrap gap-2">
          {options.map((option, index) => (
            <Button type="button" key={option} variant={selected === index ? 'primary' : 'secondary'}
              aria-pressed={selected === index} onClick={() => onSelect(index)}>
              {option}
            </Button>
          ))}
        </div>
      </div>
      {selected !== undefined && <p role="status" className="rounded-xl border border-line bg-surface-subtle p-3 text-sm text-ink-secondary">
        <strong>{selected === correctIndex ? 'Correct. ' : 'Not quite. '}</strong>{explanation}
      </p>}
    </Card>
  );
}

