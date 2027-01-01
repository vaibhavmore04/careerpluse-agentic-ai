import type { Lesson } from '../schemas/curriculum';
import { getStudioStudy } from './studioStudy';
import { getStudioWorkedCheck } from './studioWorkedChecks';

export function enrichStudioLesson(lesson: Lesson): Lesson {
  const study = getStudioStudy(lesson.moduleId, lesson.order);
  const workedCheck = getStudioWorkedCheck(lesson.moduleId, lesson.order);
  if (!study || !workedCheck || lesson.stages.learn.some(block => block.id === 'studio-worked-check')) return lesson;

  const existingUrls = new Set([...lesson.stages.learn, ...lesson.stages.review]
    .flatMap(block => block.type === 'external_reference' ? block.items.map(item => item.url) : []));
  const references = study.references.filter(({ url }) => !existingUrls.has(url));
  const diagram = !lesson.stages.learn.some(block => block.type === 'diagram')
    ? lesson.stages.explore.find(block => block.type === 'diagram')
    : undefined;

  const learn: Lesson['stages']['learn'] = [
    ...lesson.stages.learn.filter(block => block.type !== 'video'),
    { id: 'studio-worked-check', type: 'text', title: 'Worked concept check', markdown: workedCheck },
    ...(diagram ? [{ ...diagram, id: 'studio-study-diagram' }] : []),
  ];
  if (references.length) {
    learn.push({
      id: 'studio-source-readings',
      type: 'external_reference',
      items: references.map(reference => ({ ...reference, note: 'Further reading for this mission.' })),
    });
  }

  return { ...lesson, stages: { ...lesson.stages, learn } };
}
