import type { Lesson } from '@content/schemas/curriculum';

/**
 * Generates a real, standards-compliant PDF 1.4 binary document directly in the browser
 * containing the student's structured lesson study notes, glossary, mistakes, and interview Q&A.
 */
function escapePdfText(str: string): string {
  return str
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapLine(text: string, maxChars = 84): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    if ((current + ' ' + w).trim().length > maxChars) {
      if (current) lines.push(current);
      current = w;
    } else {
      current = (current + ' ' + w).trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [''];
}

export function buildLessonStudyPdfBlob(lesson: Lesson): Blob {
  const rawLines: Array<{ text: string; bold?: boolean; size?: number }> = [
    { text: 'CareerPluse — Master Program in Agentic AI & Generative AI', bold: true, size: 13 },
    { text: `Module 01 Study Notes • Lesson ${lesson.order}: ${lesson.title}`, bold: true, size: 11 },
    { text: `Estimated Time: ${lesson.estimatedMinutes} mins | Version: ${lesson.version}`, size: 9 },
    { text: ' ' },
    { text: '1. LESSON SUMMARY', bold: true, size: 11 },
    ...wrapLine(lesson.summary).map((l) => ({ text: l, size: 10 })),
    { text: ' ' },
    { text: '2. LEARNING OBJECTIVES', bold: true, size: 11 },
    ...lesson.objectives.flatMap((o) => wrapLine(`* ${o}`).map((l) => ({ text: l, size: 10 }))),
    { text: ' ' },
    { text: '3. KEY GLOSSARY', bold: true, size: 11 },
    ...lesson.glossary.flatMap((g) =>
      wrapLine(`- ${g.term}: ${g.simpleDefinition} (Example: ${g.everydayExample})`).map((l) => ({
        text: l,
        size: 9,
      }))
    ),
    { text: ' ' },
    { text: '4. KEY TAKEAWAYS', bold: true, size: 11 },
    ...lesson.keyTakeaways.flatMap((k) => wrapLine(`* ${k}`).map((l) => ({ text: l, size: 10 }))),
    { text: ' ' },
    { text: '5. COMMON MISTAKES & FIXES', bold: true, size: 11 },
    ...lesson.commonMistakes.flatMap((m) => [
      ...wrapLine(`Mistake: ${m.mistake}`).map((l) => ({ text: l, size: 9 })),
      ...wrapLine(`Fix: ${m.fix}`).map((l) => ({ text: l, size: 9 })),
    ]),
    { text: ' ' },
    { text: '6. INTERVIEW QUESTIONS & ANSWERS', bold: true, size: 11 },
    ...lesson.interviewQuestions.flatMap((qa) => [
      ...wrapLine(`Q: ${qa.question}`).map((l) => ({ text: l, bold: true, size: 9 })),
      ...wrapLine(`A: ${qa.answer}`).map((l) => ({ text: l, size: 9 })),
    ]),
  ];

  // Paginate lines (~46 lines per Letter page)
  const pages: Array<typeof rawLines> = [];
  const linesPerPage = 46;
  for (let i = 0; i < rawLines.length; i += linesPerPage) {
    pages.push(rawLines.slice(i, i + linesPerPage));
  }

  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // 1
  const pagesId = addObj(''); // 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); // 3
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); // 4

  const pageIds: number[] = [];
  for (const pageLines of pages) {
    let stream = 'BT\n';
    let y = 745;
    for (const line of pageLines) {
      const font = line.bold ? '/F2' : '/F1';
      const size = line.size ?? 10;
      stream += `${font} ${size} Tf\n1 0 0 1 48 ${y} Tm\n(${escapePdfText(line.text)}) Tj\n`;
      y -= size + 5;
    }
    stream += 'ET\n';

    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadLessonStudyPdf(lesson: Lesson): void {
  const blob = buildLessonStudyPdfBlob(lesson);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${lesson.id}-careerpluse-study-notes.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
