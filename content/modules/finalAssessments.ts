import { EXPANSION_FINALS, EXPANSION_FINAL_KEYS } from './expansion';
import type { QuizAnswerKey, QuizDefinition } from '../schemas/curriculum';

type Scenario = [prompt: string, options: [string, string, string], correctIndex: number, explanation: string, skillTag: string];

const scenarios: Record<string, Scenario[]> = {
  'les-01-06': [
    ['A clinic must reject dates outside its required format. What should run first?', ['A generative model', 'A deterministic validator', 'A classifier trained on old dates'], 1, 'A known format is cheaper and more reliable to enforce with a rule.', 'ai-foundations'],
    ['A model has a 160-token context window. Input uses 115 tokens. What is the maximum remaining output?', ['45 tokens', '115 tokens', '160 tokens'], 0, 'Input and output share the window: 160 − 115 = 45.', 'tokenization'],
    ['A campus assistant needs the current refund policy. How should it answer?', ['Use the most confident completion', 'Use an older policy from training', 'Retrieve the current policy and cite it'], 2, 'Retrieval supplies current evidence without retraining.', 'ai-architecture'],
    ['A tool returns all the data needed to finish an order inquiry. What should the agent do?', ['Call the same tool again', 'Answer from the result and stop', 'Invent an additional goal'], 1, 'The goal is satisfied; further calls add cost and risk.', 'agent-loops'],
    ['A text-only workflow receives a voice note. What step makes the words available?', ['Transcribe speech to text', 'Count the bytes', 'Use image OCR'], 0, 'Transcription converts speech into text for the next step.', 'multimodal-ai'],
  ],
  'les-02-03': [
    ['A payload parses as JSON but its category is a list. What should the pipeline do?', ['Convert the list into a label', 'Validate the category type and handle the invalid record', 'Trust anything that parses'], 1, 'JSON parsing does not validate the application schema.', 'python'],
    ['Two independent requests each wait one second. What lets their waits overlap?', ['Scheduled coroutines with asyncio.gather', 'Sequential awaits', 'A synchronous sleep before each call'], 0, 'Independent I/O can run concurrently when both coroutines are scheduled.', 'python'],
    ['Which transformation makes " Billing " match "billing"?', ['Lowercasing only', 'Removing every internal character', 'Stripping outer whitespace and lowercasing'], 2, 'Case conversion does not remove the whitespace.', 'python'],
    ['A batch is empty. What should a function that returns matching ticket IDs do?', ['Return an empty list', 'Return a made-up ID', 'Index the first ticket'], 0, 'An empty result is the consistent return type when no tickets match.', 'python'],
    ['Request B needs the ID returned by request A. What should happen?', ['Run B first', 'Wait for A before starting B', 'Fire both with the same placeholder ID'], 1, 'The dependency makes this pair sequential.', 'python'],
  ],
};

export const FINAL_QUIZZES: Record<string, QuizDefinition> = { ...EXPANSION_FINALS };
export const FINAL_ANSWER_KEYS: Record<string, QuizAnswerKey> = { ...EXPANSION_FINAL_KEYS };

for (const [lessonId, items] of Object.entries(scenarios)) {
  const moduleId = `mod-${lessonId.split('-')[1]}`;
  const id = `final-${moduleId}`;
  FINAL_QUIZZES[id] = {
    id, moduleId, lessonId,
    title: 'Module final assessment',
    assessmentType: 'official_assessment',
    passThreshold: 70,
    xpReward: 4,
    questions: items.map(([prompt, options, , , skillTag], index) => ({
      id: `q${index + 1}`, prompt, options, skillTag, level: 'scenario',
    })),
  };
  FINAL_ANSWER_KEYS[id] = {
    quizId: id,
    answers: Object.fromEntries(items.map(([, , correctIndex, explanation], index) => [
      `q${index + 1}`, { correctIndex, explanation },
    ])),
  };
}
