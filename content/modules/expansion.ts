import type { LabDefinition, Lesson, QuizAnswerKey, QuizDefinition } from '../schemas/curriculum';
import { units as phaseOneUnits, type Question } from './phaseOneUnits';
import { phaseTwoUnits } from './phaseTwoUnits';
import { phaseThreeUnits } from './phaseThreeUnits';
import { phaseFourUnits } from './phaseFourUnits';
import { phaseFiveUnits } from './phaseFiveUnits';
import { phaseSixUnits } from './phaseSixUnits';
import { activityShare, categoryBudgets } from './xpAllocation';

const units = { ...phaseOneUnits, ...phaseTwoUnits, ...phaseThreeUnits, ...phaseFourUnits, ...phaseFiveUnits, ...phaseSixUnits };
const sourceLinks: Record<string, string> = {
  '06-01': '[OpenAI API reference](https://developers.openai.com/api/reference/overview)',
  '06-02': '[Hugging Face Transformers pipelines](https://huggingface.co/docs/transformers/en/main_classes/pipelines)',
  '06-03': '[LangChain overview](https://docs.langchain.com/oss/python/langchain/overview) and [LlamaIndex RAG concepts](https://developers.llamaindex.ai/python/framework/understanding/rag/)',
  '07-02': '[FAISS documentation](https://faiss.ai/) and [Pinecone metadata filtering](https://docs.pinecone.io/guides/search/filter-by-metadata)',
  '07-03': '[Pinecone hybrid search](https://docs.pinecone.io/guides/search/hybrid-search)',
  '08-02': '[OpenAI function calling](https://developers.openai.com/api/docs/guides/function-calling)',
  '09-01': '[CrewAI flows](https://docs.crewai.com/en/concepts/flows)',
  '09-02': '[AutoGen teams](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/tutorial/teams.html)',
  '09-03': '[LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)',
  '11-01': '[LangGraph workflow and agent patterns](https://docs.langchain.com/oss/python/langgraph/workflows-agents)',
  '11-02': '[Pandas groupby guide](https://pandas.pydata.org/docs/user_guide/groupby.html)',
  '12-01': '[Streamlit session state](https://docs.streamlit.io/develop/api-reference/caching-and-state/st.session_state)',
  '12-02': '[FastAPI streaming responses](https://fastapi.tiangolo.com/advanced/custom-response/#streamingresponse)',
  '12-03': '[Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)',
  '13-01': '[LlamaIndex RAG concepts](https://developers.llamaindex.ai/python/framework/understanding/rag/)',
  '13-03': '[HyDE paper](https://aclanthology.org/2023.acl-long.99/) and [RAGAS faithfulness](https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/faithfulness/)',
  '14-01': '[TRL supervised fine-tuning](https://huggingface.co/docs/trl/sft_trainer)',
  '14-02': '[PEFT LoRA](https://huggingface.co/docs/peft/package_reference/lora)',
  '14-03': '[PEFT quantization](https://huggingface.co/docs/peft/developer_guides/quantization)',
  '15-01': '[Tesseract documentation](https://tesseract-ocr.github.io/tessdoc/)',
  '15-02': '[FFprobe reference](https://ffmpeg.org/ffprobe.html)',
  '16-03': '[Presidio analyzer](https://microsoft.github.io/presidio/analyzer/)',
  '17-01': '[MLflow tracking](https://mlflow.org/docs/latest/ml/tracking/)',
  '17-02': '[GitHub Actions documentation](https://docs.github.com/en/actions)',
  '18-01': '[Docker images](https://docs.docker.com/get-started/docker-concepts/the-basics/what-is-an-image/)',
  '19-01': '[LangSmith evaluation](https://docs.langchain.com/langsmith/evaluation)',
  '19-02': '[OpenTelemetry traces](https://opentelemetry.io/docs/concepts/signals/traces/)',
  '19-03': '[Prometheus histograms](https://prometheus.io/docs/practices/histograms/)',
  '20-02': '[GitHub webhook best practices](https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks)',
  '23-01': '[n8n workflows](https://docs.n8n.io/workflows/)',
  '23-02': '[Flowise documentation](https://docs.flowiseai.com/)',
  '24-02': '[Reflexion paper](https://proceedings.neurips.cc/paper/2023/hash/1b44b878bb782e6954cd888628510e90-Abstract-Conference.html)',
  '24-03': '[LangGraph persistence](https://docs.langchain.com/oss/python/langgraph/persistence)',
  '25-01': '[Neo4j Cypher manual](https://neo4j.com/docs/cypher-manual/current/)',
  '26-01': '[OWASP GenAI Security Project](https://genai.owasp.org/llm-top-10/)',
  '27-02': '[WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket) and [WebRTC](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)',
  '30-01': '[GitHub README documentation](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)',
};

export function expansionPrediction(lessonId: string) {
  const [, moduleNumber, order] = lessonId.split('-');
  const unit = units[Number(moduleNumber)]?.[Number(order) - 1];
  return unit?.demo?.[0] ?? unit?.questions[0];
}

export const EXPANSION_LABS: Record<string, LabDefinition> = {};
export const EXPANSION_QUIZZES: Record<string, QuizDefinition> = {};
export const EXPANSION_KEYS: Record<string, QuizAnswerKey> = {};
export const EXPANSION_FINALS: Record<string, QuizDefinition> = {};
export const EXPANSION_FINAL_KEYS: Record<string, QuizAnswerKey> = {};
export const EXPANSION_LESSONS: Lesson[] = [];

function assessment(id: string, lessonId: string, title: string, items: { question: Question; skill: string }[], xpReward: number, final = false) {
  const moduleId = 'mod-' + lessonId.split('-')[1];
  const levels = ['basic', 'basic', 'intermediate', 'scenario', 'debug'] as const;
  const quiz: QuizDefinition = {
    id, lessonId, moduleId, title, passThreshold: 70, xpReward,
    assessmentType: final ? 'official_assessment' : 'practice_quiz',
    questions: items.map(({ question: [prompt, options], skill }, index) => ({
      id: 'q' + (index + 1), prompt, options, skillTag: skill, level: final ? 'scenario' : levels[index],
    })),
  };
  const key: QuizAnswerKey = {
    quizId: id,
    answers: Object.fromEntries(items.map(({ question: [, , correctIndex, explanation] }, index) => [
      'q' + (index + 1), { correctIndex, explanation },
    ])),
  };
  return { quiz, key };
}

for (const [number, moduleUnits] of Object.entries(units)) {
  const prefix = number.padStart(2, '0');
  const moduleId = 'mod-' + prefix;
  const [, , labBudget, quizBudget, finalBudget] = categoryBudgets(Number(number));
  for (const [index, unit] of moduleUnits.entries()) {
    const order = index + 1;
    const suffix = prefix + '-' + String(order).padStart(2, '0');
    const id = 'les-' + suffix;
    const labId = 'lab-' + suffix;
    const quizId = 'quiz-' + suffix;
    const checklist = ['The chosen approach fits the scenario', 'One edge case has an expected result', 'A test can check that result'];
    const { quiz, key } = assessment(quizId, id, unit.title + ' check',
      unit.questions.map((question) => ({ question, skill: unit.skill })),
      activityShare(quizBudget, index, moduleUnits.length));
    EXPANSION_QUIZZES[quizId] = quiz;
    EXPANSION_KEYS[quizId] = key;

    EXPANSION_LABS[labId] = {
      id: labId, moduleId, lessonId: id, title: unit.title + ' lab', difficulty: 'guided',
      executionMode: 'pyodide', assessmentType: 'formative_practice',
      xpReward: activityShare(labBudget, index, moduleUnits.length * 2),
      prompt: unit.task, starterCodeGuide: [unit.task, 'Use the first public test as a worked input/output example.'],
      starterCode: 'def ' + unit.signature + ':\n    # Replace this stub.\n    raise NotImplementedError()',
      expectedOutput: 'All public tests pass.',
      hints: [unit.flow[1][1], 'Implement the smallest working case first, then try the edge cases.'],
      referenceSolution: 'def ' + unit.signature + ':\n' + unit.solution,
      publicTests: unit.tests.map((expression, test) => ({
        name: ['Typical input', 'Boundary or invalid input', 'Additional edge case', 'Reject zero scale'][test],
        assertionCode: 'assert ' + expression,
      })),
    };

    EXPANSION_LESSONS.push({
      id, moduleId, chapterId: 'ch-' + suffix, order, title: unit.title, estimatedMinutes: 30,
      status: 'published', version: '1.0.0', skillTags: [unit.skill],
      objectives: ['Explain how the steps in the workflow connect.', unit.task],
      prerequisites: index ? [moduleUnits[index - 1].title] : ['Pass the preceding module.'],
      summary: unit.scenario,
      keyTakeaways: unit.flow.map(([label, detail]) => label + ': ' + detail),
      glossary: [{ term: unit.flow[1][0], simpleDefinition: unit.flow[1][1], everydayExample: unit.scenario }],
      commonMistakes: [{ mistake: unit.questions[4][0], fix: unit.questions[4][3] }],
      interviewQuestions: [{ question: unit.questions[3][0], answer: unit.questions[3][3] }],
      stages: {
        learn: [
          { id: 'scenario', type: 'text', markdown: unit.scenario },
          { id: 'study', type: 'text', title: unit.title,
            markdown: unit.theory + (sourceLinks[suffix] ? '\n\nFurther reading: ' + sourceLinks[suffix] + '.' : ''),
          },
        ],
        explore: [
          {
            id: 'flow', type: 'diagram', engine: 'interactive_flow', title: unit.title + ' walkthrough',
            caption: 'Select each step to inspect its role in the workflow.',
            nodes: unit.flow.map(([label, detail], step) => ({
              id: String(step), label, detail, role: ['Input', 'Operation', 'Outcome'][step], x: step * 180, y: 0,
            })),
            edges: [{ id: 'first', source: '0', target: '1' }, { id: 'second', source: '1', target: '2' }],
          },
          {
            id: 'experiment', type: 'interactive_simulation', title: 'Compare workflow decisions',
            simulationKind: 'decision_explorer', instructions: unit.scenario, isIllustrativeSimulation: true,
            decisions: (unit.demo ?? unit.questions.slice(1, 4)).map(([prompt, options, correctIndex, explanation]) => ({
              prompt, options, correctIndex, explanation,
            })),
          },
        ],
        practice: [
          { id: 'build', type: 'coding_exercise', title: 'Browser Python lab', labId, summary: unit.task, assessmentType: 'formative_practice' },
          {
            id: 'apply', type: 'project_task', title: 'Apply the workflow',
            scenario: unit.scenario, requirements: [unit.task, 'Explain one limitation of the simplified lab.'],
            deliverablePrompt: 'Describe the approach you would use, an edge case, and the expected output of a test for that edge case.',
            checklist, referenceSolution: unit.theory, alternativeApproaches: [unit.questions[3][3]],
          },
        ],
        challenge: [{ id: 'quiz', type: 'quiz', title: 'Knowledge check', quizId, passThreshold: 70, assessmentType: 'practice_quiz' }],
        review: [
          { id: 'cards', type: 'flashcard', cards: unit.questions.slice(3).map(([front, , , back], card) => ({
            id: id + '-review-' + card, front, back, skillTag: unit.skill,
          })) },
          { id: 'notes', type: 'downloadable_resource', title: 'Study notes', description: 'Download the theory, walkthrough and review notes.', format: 'pdf', downloadKey: id },
        ],
      },
    });
  }
  const finalId = 'final-' + moduleId;
  const items = moduleUnits.flatMap(({ final, skill }) => final.map((question) => ({ question, skill })));
  const lastLesson = String(moduleUnits.length).padStart(2, '0');
  const { quiz, key } = assessment(finalId, 'les-' + prefix + '-' + lastLesson, 'Module final assessment', items, finalBudget, true);
  EXPANSION_FINALS[finalId] = quiz;
  EXPANSION_FINAL_KEYS[finalId] = key;
}

export function expansionChapters(moduleId: string) {
  return EXPANSION_LESSONS.filter((lesson) => lesson.moduleId === moduleId)
    .map(({ chapterId, id, title, order, estimatedMinutes, status, skillTags }) => ({
      id: chapterId, title, order, lessons: [{ id, title, order, estimatedMinutes, status, skillTags }],
    }));
}
