import type { LabDefinition, Lesson, QuizAnswerKey, QuizDefinition } from '../../schemas/curriculum';

type Question = [string, string[], number, string];
interface Unit {
  title: string;
  skill: string;
  concept: string;
  definition: string;
  example: string;
  study: string;
  mistake: string;
  fix: string;
  task: string;
  code: string;
  solution: string;
  tests: string[];
  questions: Question[];
}

const videos = [
  { id: 'rfscVS0vtbw', title: 'Learn Python - Full Course for Beginners [Tutorial]', publisher: 'freeCodeCamp.org', topic: 'Lists, dictionaries and functions' },
  { id: 't5Bo1Je9EmE', title: 'Python Asynchronous Programming - AsyncIO & Async/Await', publisher: 'Tech With Tim', topic: 'Coroutines, await and concurrent work' },
  { id: 'tb8gHvYlCFs', title: 'Python Requests Tutorial: Request Web Pages, Download Images, POST Data, Read JSON, and More', publisher: 'Corey Schafer', topic: 'HTTP status codes, JSON and request timeouts' },
];

const units: Unit[] = [
  {
    title: 'Python Fundamentals for AI Engineers',
    skill: 'python-fundamentals',
    concept: 'Structured record',
    definition: 'A dictionary groups named fields for one item; a list keeps records in order.',
    example: 'A support ticket has a category, message and priority.',
    study: 'Use a list for multiple tickets and a dictionary for each ticket. A function makes validation repeatable. Use .get() when missing fields are acceptable, then branch explicitly on the result. Normalize strings with strip() and lower() before comparison, not after. Keep the original records unchanged so other pipeline stages can still use them.',
    mistake: 'Comparing a raw label with a canonical label.',
    fix: 'Normalize whitespace and case, and decide how empty or missing values should behave.',
    task: 'Count valid records matching a category without mutating the input.',
    code: 'def count_category(records, category):\n    # Normalize the target and each record category.\n    return 0\n\nprint(count_category([{"category": " Billing "}, {}], "billing"))',
    solution: 'def count_category(records, category):\n    target = category.strip().lower()\n    if not target:\n        return 0\n    return sum(1 for r in records if isinstance(r.get("category"), str) and r["category"].strip().lower() == target)\n\nprint(count_category([{"category": " Billing "}, {}], "billing"))',
    tests: ['assert count_category([{"category": " Billing "}, {}], "billing") == 1', 'assert count_category([{"category": None}, {"category": "BILLING"}], " Billing ") == 1', 'assert count_category([{"category": " "}], "") == 0'],
    questions: [
      ['Which type represents named fields on a single ticket?', ['List', 'Dictionary', 'Integer'], 1, 'A dictionary maps field names to values.'],
      ['What avoids a KeyError for a missing optional field?', ['record.get("category")', 'record["category"]', 'len(record)'], 0, '.get() returns None by default when the key is missing.'],
      ['Which operation removes outside whitespace?', ['lower()', 'splitlines()', 'strip()'], 2, 'strip() removes leading and trailing whitespace.'],
      ['Why not normalize records in place here?', ['Python forbids changes to dictionaries', 'Other stages may need the original values', 'It makes strings immutable'], 1, 'A pure count leaves data available for other operations.'],
      ['What should an empty target count in this lab?', ['All rows', 'Rows missing the field', 'No rows'], 2, 'Empty labels are not meaningful categories.'],
    ],
  },
  {
    title: 'Objects and Asynchronous Work',
    skill: 'python-async',
    concept: 'Asynchronous I/O',
    definition: 'An async function can suspend at await while an I/O operation is pending; unrelated tasks can then run.',
    example: 'A support assistant can wait on two independent catalog lookups without blocking the interface.',
    study: 'Encapsulate configuration in an object and expose a small method interface. Calling async def creates a coroutine; await obtains its result. asyncio.gather schedules independent calls and returns results in input order. Await dependent calls in sequence. Async does not make CPU-bound computation faster, and sessions should be closed when a real client is finished.',
    mistake: 'Treating a coroutine object as the final data.',
    fix: 'Await the coroutine inside an async function; use a fake client to test behavior without network access.',
    task: 'Implement an async batch lookup using a supplied test client. Preserve ordering and handle an empty batch.',
    code: 'import asyncio\n\nclass Catalog:\n    async def lookup(self, item):\n        return item.upper()\n\nasync def lookup_all(client, items):\n    return []\n\nprint(await lookup_all(Catalog(), ["a", "b"]))',
    solution: 'import asyncio\n\nclass Catalog:\n    async def lookup(self, item):\n        return item.upper()\n\nasync def lookup_all(client, items):\n    return await asyncio.gather(*(client.lookup(item) for item in items))\n\nprint(await lookup_all(Catalog(), ["a", "b"]))',
    tests: ['assert await lookup_all(Catalog(), ["a", "b"]) == ["A", "B"]', 'assert await lookup_all(Catalog(), []) == []', 'class Fake:\n    async def lookup(self, item):\n        await asyncio.sleep(0)\n        return item + 1\nassert await lookup_all(Fake(), [4, 1, 4]) == [5, 2, 5]'],
    questions: [
      ['What does calling an async function return before awaiting it?', ['A coroutine', 'A thread', 'The final value'], 0, 'The coroutine must be awaited or scheduled to run.'],
      ['When is gather appropriate?', ['The second call needs the first result', 'The calls are independent', 'CPU-bound math needs more cores'], 1, 'Independent I/O can overlap.'],
      ['How does gather order its results?', ['Input order', 'Completion order', 'Alphabetical order'], 0, 'Output positions correspond to input awaitables.'],
      ['Why pass in a client?', ['It makes every class static', 'It prevents async work', 'Tests can substitute a predictable fake'], 2, 'Dependency injection lets testing avoid external services.'],
      ['What should you use for a dependent second request?', ['Two ordered awaits', 'A fixed sleep', 'Ignore the first response'], 0, 'Await the first result before constructing the dependent request.'],
    ],
  },
  {
    title: 'APIs, Data Handling and Automation',
    skill: 'python-data',
    concept: 'Validation boundary',
    definition: 'A validation boundary translates untrusted input into known internal types or rejects it cleanly.',
    example: 'Convert a successful JSON response into cleaned labels before passing it to a model.',
    study: 'An HTTP client should set a timeout, inspect the status and only then consume JSON. In production HTTPX provides an async client and Pydantic can validate model schemas; this lab uses the standard library to make each check visible. Reject malformed input and skip invalid rows individually. Retry transient outages only when the request can safely be repeated, and never log credentials.',
    mistake: 'Assuming that successful HTTP status guarantees the expected data shape.',
    fix: 'Check the status, parse JSON and validate the top-level and row types separately.',
    task: 'Take a fixture status and JSON body, then extract non-empty labels. No network calls.',
    code: 'import json\n\ndef load_labels(status, body):\n    return []\n\nprint(load_labels(200, \'[{"label":" urgent "}, {}]\'))',
    solution: 'import json\n\ndef load_labels(status, body):\n    if status != 200:\n        return []\n    try:\n        rows = json.loads(body)\n    except json.JSONDecodeError:\n        return []\n    if not isinstance(rows, list):\n        return []\n    labels = []\n    for row in rows:\n        if isinstance(row, dict) and isinstance(row.get("label"), str):\n            label = row["label"].strip()\n            if label:\n                labels.append(label)\n    return labels\n\nprint(load_labels(200, \'[{"label":" urgent "}, {}]\'))',
    tests: ['assert load_labels(200, \'[{"label":" urgent "}, {}, 4, {"label":null}]\') == ["urgent"]', 'assert load_labels(503, \'[{"label":"ignore"}]\') == []', 'assert load_labels(200, "not JSON") == []\nassert load_labels(200, "{}") == []'],
    questions: [
      ['What should be checked before using an API response body?', ['Filename', 'HTTP status', 'Length of URL'], 1, 'Status distinguishes success from HTTP-level failure.'],
      ['Does HTTP 200 establish that the body meets your schema?', ['Yes', 'Only with GET', 'No'], 2, 'Status and shape are independent checks.'],
      ['Why set a timeout?', ['To bound the wait', 'To encrypt the payload', 'To retry all requests'], 0, 'A timeout prevents an unbounded wait.'],
      ['Which response is a candidate for a bounded retry of a safe GET?', ['A permanent 404', 'A temporary 503', 'A schema mismatch in a 200 response'], 1, '503 can represent a transient service outage.'],
      ['What should be excluded from debugging logs?', ['A status code', 'A request correlation ID', 'Authorization tokens'], 2, 'Tokens give access to protected services.'],
    ],
  },
];

export const MOD_02_LABS: Record<string, LabDefinition> = {};
export const MOD_02_QUIZZES: Record<string, QuizDefinition> = {};
export const MOD_02_ANSWER_KEYS: Record<string, QuizAnswerKey> = {};

export const MOD_02_LESSONS: Lesson[] = units.map((unit, index) => {
  const suffix = `02-0${index + 1}`;
  const id = `les-${suffix}`;
  const labId = `lab-${suffix}`;
  const quizId = `quiz-${suffix}`;
  const moduleId = 'mod-02';
  const title = unit.title;

  MOD_02_LABS[labId] = {
    id: labId, moduleId, lessonId: id, title: unit.task,
    difficulty: 'guided', executionMode: 'pyodide', assessmentType: 'formative_practice', xpReward: 75,
    prompt: unit.task, starterCodeGuide: [unit.definition, unit.fix],
    starterCode: unit.code, expectedOutput: ['1', "['A', 'B']", "['urgent']"][index],
    hints: [unit.fix], referenceSolution: unit.solution,
    publicTests: unit.tests.map((assertionCode, test) => ({ name: `Fixture ${test + 1}`, assertionCode })),
  };

  MOD_02_QUIZZES[quizId] = {
    id: quizId, moduleId, lessonId: id, title: `${title} check`,
    assessmentType: 'practice_quiz', passThreshold: 70, xpReward: 50,
    questions: unit.questions.map(([prompt, options], question) => ({
      id: `q${question + 1}`, prompt, options, skillTag: unit.skill,
      level: (['basic', 'basic', 'intermediate', 'scenario', 'debug'] as const)[question],
    })),
  };

  MOD_02_ANSWER_KEYS[quizId] = {
    quizId,
    answers: Object.fromEntries(unit.questions.map(([, , correctIndex, explanation], question) => [
      `q${question + 1}`, { correctIndex, explanation },
    ])),
  };

  return {
    id, moduleId, chapterId: `ch-${suffix}`, title, order: index + 1,
    estimatedMinutes: 30, status: 'published', version: '1.0.0',
    objectives: [`Explain ${unit.concept.toLowerCase()} using a practical example.`, unit.task],
    prerequisites: index ? [units[index - 1].title] : ['Module 01 foundations'],
    skillTags: ['python', unit.skill],
    summary: unit.definition, keyTakeaways: [unit.definition, unit.fix],
    glossary: [{ term: unit.concept, simpleDefinition: unit.definition, everydayExample: unit.example }],
    commonMistakes: [{ mistake: unit.mistake, fix: unit.fix }],
    interviewQuestions: [{ question: unit.questions[3][0], answer: unit.questions[3][3] }],
    stages: {
      discover: [{ id: 'scenario', type: 'text', markdown: unit.example }],
      watch: [{
        id: 'video', type: 'video', title: videos[index].title, provenance: 'curated_external',
        provider: 'youtube', youtubeId: videos[index].id, sourceOrg: videos[index].publisher,
        sourceUrl: `https://www.youtube.com/watch?v=${videos[index].id}`,
        durationLabel: 'Supplemental tutorial', summary: `Focus on: ${videos[index].topic}.`,
        keyTopics: [{ label: 'Focus topic', description: videos[index].topic }],
      }, {
        id: 'reading', type: 'external_reference', items: [{
          title: ['Data Structures', 'Coroutines and Tasks', 'JSON encoder and decoder'][index],
          org: 'Python Software Foundation',
          url: ['https://docs.python.org/3/tutorial/datastructures.html', 'https://docs.python.org/3/library/asyncio-task.html', 'https://docs.python.org/3/library/json.html'][index],
          note: 'Official Python reading and examples for this lesson.',
        }],
      }],
      understand: [{ id: 'study', type: 'text', title: unit.concept, markdown: unit.study }],
      experiment: [{
        id: 'predict', type: 'text', title: 'Predict before running',
        markdown: `Read the three fixtures in the Build stage and write down what each should return. Change one input after the tests pass. Explain what changed and why.\n\nWatch for this mistake: ${unit.mistake}`,
      }],
      build: [{ id: 'build', type: 'coding_exercise', labId, title: 'Practice lab', summary: unit.task, assessmentType: 'formative_practice' }],
      evaluate: [{ id: 'quiz', type: 'quiz', quizId, title: 'Knowledge check', passThreshold: 70, assessmentType: 'practice_quiz' }],
      apply: [{
        id: 'apply', type: 'project_task', title: 'Design a support-ticket pipeline',
        scenario: unit.example, requirements: [unit.task],
        deliverablePrompt: 'Describe your input, the operation, and one example of invalid input with its expected result.',
        checklist: ['Input and expected output are explicit', 'An edge case is handled', 'The design can be tested without a paid service'],
        referenceSolution: `${unit.definition} ${unit.fix}`,
        alternativeApproaches: ['Add a separate validation function and test it independently.'],
      }],
      reflect: [
        { id: 'cards', type: 'flashcard', cards: [{ id: `${id}-concept`, front: unit.concept, back: unit.definition, skillTag: unit.skill }] },
        { id: 'notes', type: 'downloadable_resource', title: 'Study notes', description: 'Download objectives, takeaways, glossary and review questions.', format: 'pdf', downloadKey: id },
      ],
    },
  };
});

