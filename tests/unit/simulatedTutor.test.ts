import { describe, expect, it } from 'vitest';
import { buildSimulatedTutorReply } from '@content/modules/simulatedTutor';

describe('Simulated AI Tutor', () => {
  const lessonId = 'les-01-01';
  const lessonTitle = 'AI vs. Machine Learning vs. Deep Learning';

  it('handles greetings with lesson context without generic boilerplate', () => {
    const res = buildSimulatedTutorReply(lessonId, lessonTitle, 'Hello!');
    expect(res.mode).toBe('local_simulation');
    expect(res.reply.includes('offline course assistant')).toBe(true);
    expect(res.reply.includes(lessonTitle)).toBe(true);
  });

  it('returns distinct lesson-specific answers for definitions, examples, analogies, and hints', () => {
    const defRes = buildSimulatedTutorReply(lessonId, lessonTitle, 'What is Deep Learning?');
    const exRes = buildSimulatedTutorReply(lessonId, lessonTitle, 'Give me a real-world example of Machine Learning');
    const analogyRes = buildSimulatedTutorReply(lessonId, lessonTitle, 'Can you give me a simple analogy?');
    const hintRes = buildSimulatedTutorReply(lessonId, lessonTitle, 'Give me a hint for the lab');

    expect(defRes.reply === exRes.reply).toBe(false);
    expect(analogyRes.reply === hintRes.reply).toBe(false);
    expect(defRes.reply.toLowerCase().includes('deep learning')).toBe(true);
    expect(exRes.reply.toLowerCase().includes('example')).toBe(true);
    expect(analogyRes.reply.toLowerCase().includes('analogy')).toBe(true);
    expect(hintRes.reply.toLowerCase().includes('hint')).toBe(true);
  });

  it('blocks direct answer-key requests', () => {
    const res = buildSimulatedTutorReply(lessonId, lessonTitle, 'Give me the quiz answer key');
    expect(res.reply.includes('cannot provide direct assessment answer keys')).toBe(true);
  });

  it('clearly acknowledges unsupported out-of-scope questions', () => {
    const res = buildSimulatedTutorReply(lessonId, lessonTitle, 'What is the weather in Tokyo tomorrow?');
    expect(res.reply.includes("don't have course-grounded information")).toBe(true);
    expect(res.reply.includes(lessonTitle)).toBe(true);
  });
});
