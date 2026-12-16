import { AVAILABLE_LABS, AVAILABLE_LESSONS } from './available';
import type { ContentBlock } from '../schemas/curriculum';

type Lesson = (typeof AVAILABLE_LESSONS)[number];

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'as', 'into',
  'and', 'or', 'but', 'if', 'then', 'than', 'so', 'that', 'this', 'these',
  'those', 'it', 'its', 'i', 'me', 'my', 'you', 'your', 'we', 'our', 'they',
  'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'can', 'could',
  'would', 'should', 'do', 'does', 'did', 'have', 'has', 'had', 'will', 'about',
  'please', 'tell', 'explain', 'define', 'definition', 'meaning', 'mean', 'give',
  'show', 'help', 'understand', 'lesson', 'module', 'concept', 'simply', 'simple',
]);

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractKeywords(text: string): string[] {
  return normalize(text)
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w));
}

function scoreMatch(queryKeywords: string[], targetText: string): number {
  if (queryKeywords.length === 0) return 0;
  const hay = normalize(targetText);
  let score = 0;
  for (const kw of queryKeywords) {
    if (hay.includes(kw)) {
      score += kw.length >= 5 ? 2 : 1;
    }
  }
  return score;
}

function isGreeting(qNorm: string): boolean {
  return /^(hi|hello|hey|howdy|greetings|good\s+(morning|afternoon|evening)|yo)(\s+tutor|\s+there)?$/.test(qNorm);
}

function isThanksOrBye(qNorm: string): boolean {
  return /^(thanks|thank you|thx|ty|got it|bye|goodbye|see you)$/.test(qNorm);
}

function findLessonTextBlocks(lesson: Lesson) {
  const blocks: Array<{ title: string; body: string }> = [];
  for (const stageKey of ['discover', 'understand', 'experiment', 'apply'] as const) {
    for (const block of lesson.stages[stageKey] as ContentBlock[]) {
      if (block.type === 'text') {
        blocks.push({ title: block.title ?? lesson.title, body: block.markdown });
      }
    }
  }
  return blocks;
}

function findLessonLab(lesson: Lesson) {
  for (const block of lesson.stages.build as ContentBlock[]) {
    if (block.type === 'coding_exercise') {
      return AVAILABLE_LABS[block.labId];
    }
  }
  return undefined;
}

export function buildSimulatedTutorReply(
  lessonId: string,
  lessonTitle: string,
  question: string
): { mode: 'local_simulation'; reply: string } {
  const prefix = '[Simulated Tutor] ';
  const qNorm = normalize(question);
  const qLower = question.toLowerCase();

  if (!qNorm) {
    return {
      mode: 'local_simulation',
      reply: `${prefix}Ask a question about "${lessonTitle}", a glossary term, an example, or request a lab hint.`,
    };
  }

  // 1. Answer-key / spoiler guard
  if (
    qLower.includes('quiz answer') ||
    qLower.includes('answer key') ||
    qLower.includes('correct option') ||
    qLower.includes('give me the answers')
  ) {
    return {
      mode: 'local_simulation',
      reply:
        `${prefix}I cannot provide direct assessment answer keys. Share which concept or option confuses you in "${lessonTitle}" and I will walk you through the reasoning!`,
    };
  }

  const lesson: Lesson | undefined =
    AVAILABLE_LESSONS.find((l) => l.id === lessonId) ??
    AVAILABLE_LESSONS.find((l) => normalize(l.title) === normalize(lessonTitle));

  const topicHints = lesson
    ? lesson.glossary.slice(0, 3).map((g) => g.term).join(', ')
    : lessonTitle;

  // 2. Greetings & conversational closers
  if (isGreeting(qNorm)) {
    const firstObj = lesson?.objectives[0] ? ` Today's focus: ${lesson.objectives[0]}` : '';
    return {
      mode: 'local_simulation',
      reply: `${prefix}Hello! I am your offline course assistant for "${lesson?.title ?? lessonTitle}".${firstObj} Try asking me to define ${topicHints}, give an analogy, or share a lab hint.`,
    };
  }

  if (isThanksOrBye(qNorm)) {
    return {
      mode: 'local_simulation',
      reply: `${prefix}You're welcome! Keep progressing through "${lesson?.title ?? lessonTitle}", and ask anytime if you want a definition, example, or hint.`,
    };
  }

  const keywords = extractKeywords(question);

  // 3. Explicit intent: Lab Hint
  if (/\b(hint|stuck|debug|coding|lab|exercise|challenge)\b/.test(qNorm) && lesson) {
    const lab = findLessonLab(lesson);
    if (lab && lab.hints.length > 0) {
      const guide = lab.starterCodeGuide[0] ? ` Step to check: ${lab.starterCodeGuide[0]}` : '';
      return {
        mode: 'local_simulation',
        reply: `${prefix}Hint for "${lab.title}": ${lab.hints[0]}${guide}`,
      };
    }
    if (lesson.commonMistakes.length > 0) {
      const cm = lesson.commonMistakes[0];
      return {
        mode: 'local_simulation',
        reply: `${prefix}Common pitfall to watch for in "${lesson.title}": ${cm.mistake} Fix: ${cm.fix}`,
      };
    }
  }

  // 4. Explicit intent: Summary / Revision
  if (/\b(summary|summarize|recap|revise|revision|overview|tldr|takeaway|takeaways)\b/.test(qNorm) && lesson) {
    const topTakeaways = lesson.keyTakeaways.slice(0, 2).join(' • ');
    return {
      mode: 'local_simulation',
      reply: `${prefix}Summary of "${lesson.title}": ${lesson.summary} Key takeaways: ${topTakeaways}`,
    };
  }

  // 5. Explicit intent: Analogy / Simpler explanation
  if (/\b(analogy|metaphor|simpler|simple|simply|eli5|again|beginner)\b/.test(qNorm) && lesson) {
    const g = lesson.glossary[0];
    if (g) {
      return {
        mode: 'local_simulation',
        reply: `${prefix}Analogy for ${g.term}: ${g.simpleDefinition} Everyday example: ${g.everydayExample}`,
      };
    }
  }

  // 6. Keyword matching within current lesson (Glossary, Interview Q&A, Text Blocks, Common Mistakes)
  if (lesson) {
    const bestGlossary = lesson.glossary
      .map((g) => ({
        item: g,
        score:
          scoreMatch(keywords, g.term) * 3 +
          scoreMatch(keywords, `${g.simpleDefinition} ${g.everydayExample}`),
      }))
      .sort((a, b) => b.score - a.score)[0];

    const wantsExample = /\b(example|examples|real world|real-world|use case|instance)\b/.test(qNorm);

    if (wantsExample && bestGlossary && bestGlossary.score > 0) {
      return {
        mode: 'local_simulation',
        reply: `${prefix}Example of ${bestGlossary.item.term}: ${bestGlossary.item.everydayExample} (${bestGlossary.item.simpleDefinition})`,
      };
    }

    if (wantsExample && lesson.glossary.length > 0) {
      const g = lesson.glossary[0];
      return {
        mode: 'local_simulation',
        reply: `${prefix}Real-world example from "${lesson.title}" (${g.term}): ${g.everydayExample}`,
      };
    }

    if (bestGlossary && bestGlossary.score >= 2) {
      const g = bestGlossary.item;
      return {
        mode: 'local_simulation',
        reply: `${prefix}${g.term}: ${g.simpleDefinition} Example: ${g.everydayExample}`,
      };
    }

    const bestQA = lesson.interviewQuestions
      .map((qa) => ({ qa, score: scoreMatch(keywords, `${qa.question} ${qa.answer}`) }))
      .sort((a, b) => b.score - a.score)[0];

    if (bestQA && bestQA.score >= 2) {
      return {
        mode: 'local_simulation',
        reply: `${prefix}${bestQA.qa.question} — ${bestQA.qa.answer}`,
      };
    }

    const bestBlock = findLessonTextBlocks(lesson)
      .map((b) => ({ b, score: scoreMatch(keywords, `${b.title} ${b.body}`) }))
      .sort((a, b) => b.score - a.score)[0];

    if (bestBlock && bestBlock.score >= 2) {
      const snippet = bestBlock.b.body.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ');
      return {
        mode: 'local_simulation',
        reply: `${prefix}From "${bestBlock.b.title}" in this lesson: ${snippet}`,
      };
    }

    if (bestGlossary && bestGlossary.score >= 1) {
      const g = bestGlossary.item;
      return {
        mode: 'local_simulation',
        reply: `${prefix}${g.term}: ${g.simpleDefinition} Example: ${g.everydayExample}`,
      };
    }
  }

  // 7. Cross-course glossary/Q&A keyword search if not found in current lesson
  if (keywords.length > 0) {
    let bestCross: { score: number; lessonTitle: string; term: string; def: string; ex: string } | undefined;
    for (const candidate of AVAILABLE_LESSONS) {
      for (const g of candidate.glossary) {
        const s = scoreMatch(keywords, `${g.term} ${g.simpleDefinition}`);
        if (s >= 2 && (!bestCross || s > bestCross.score)) {
          bestCross = {
            score: s,
            lessonTitle: candidate.title,
            term: g.term,
            def: g.simpleDefinition,
            ex: g.everydayExample,
          };
        }
      }
    }
    if (bestCross) {
      return {
        mode: 'local_simulation',
        reply: `${prefix}This is covered in "${bestCross.lessonTitle}" — ${bestCross.term}: ${bestCross.def} Example: ${bestCross.ex}`,
      };
    }
  }

  // 8. Unsupported / out-of-scope question acknowledgement
  return {
    mode: 'local_simulation',
    reply: `${prefix}I don't have course-grounded information to answer "${question.trim().slice(0, 80)}" accurately in offline mode. I can help with "${lesson?.title ?? lessonTitle}" concepts, definitions, examples, analogies, or lab hints—try asking about ${topicHints}.`,
  };
}
