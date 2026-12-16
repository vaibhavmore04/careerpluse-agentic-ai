import type { Lesson } from '@content/schemas/curriculum';
import type { CourseCertificate } from '@/services/learningStore';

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

function assemblePdfDocument(pageStreams: string[], mediaBox = '[0 0 612 792]'): Blob {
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
  for (const stream of pageStreams) {
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox ${mediaBox} /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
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

function triggerPdfDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildLessonStudyPdfBlob(lesson: Lesson): Blob {
  const rawLines: Array<{ text: string; bold?: boolean; size?: number }> = [
    { text: 'CareerPluse — Master Program in Agentic AI & Generative AI', bold: true, size: 13 },
    { text: `Module ${lesson.moduleId.slice(-2)} Study Notes • Lesson ${lesson.order}: ${lesson.title}`, bold: true, size: 11 },
    { text: `Estimated Time: ${lesson.estimatedMinutes} mins | Version: ${lesson.version}`, size: 9 },
    { text: ' ' },
    { text: '1. LESSON SUMMARY', bold: true, size: 11 },
    ...wrapLine(lesson.summary).map((l) => ({ text: l, size: 10 })),
    { text: ' ' },
    ...lesson.stages.understand.flatMap((block) => block.type === 'text'
      ? wrapLine(block.markdown).map((text) => ({ text, size: 10 }))
      : []),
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

  const pageStreams: string[] = [];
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
    pageStreams.push(stream);
  }

  return assemblePdfDocument(pageStreams, '[0 0 612 792]');
}

export function downloadLessonStudyPdf(lesson: Lesson): void {
  triggerPdfDownload(buildLessonStudyPdfBlob(lesson), `${lesson.id}-careerpluse-study-notes.pdf`);
}

export function buildCourseCertificatePdfBlob(cert: CourseCertificate): Blob {
  const issuedDate = new Date(cert.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const centeredText = (text: string, size: number, y: number, bold = false, rgb = '0.07 0.09 0.19') => {
    const approxWidth = text.length * size * (bold ? 0.54 : 0.48);
    const x = Math.max(56, Math.round((792 - approxWidth) / 2));
    return `${rgb} rg\nBT\n${bold ? '/F2' : '/F1'} ${size} Tf\n1 0 0 1 ${x} ${y} Tm\n(${escapePdfText(text)}) Tj\nET\n`;
  };

  let stream = '';
  // Subtle light background & ornamental indigo/violet/amber landscape borders
  stream += '0.98 0.98 1.00 rg\n18 18 756 576 re f\n';
  stream += '0.31 0.27 0.85 RG\n3 w\n24 24 744 564 re S\n';
  stream += '0.49 0.23 0.93 RG\n1.2 w\n34 34 724 544 re S\n';
  stream += '0.85 0.47 0.02 RG\n1 w\n120 490 m 672 490 l S\n';
  stream += '0.31 0.27 0.85 RG\n0.8 w\n160 155 m 632 155 l S\n';

  stream += centeredText('CAREERPLUSE  |  HEAL BHARAT SERVICES LLP', 12, 530, true, '0.31 0.27 0.85');
  stream += centeredText('CERTIFICATE OF COMPLETION', 28, 445, true, '0.07 0.09 0.19');
  stream += centeredText(`ACHIEVEMENT UNLOCKED: ${cert.achievement.toUpperCase()}`, 12, 412, true, '0.85 0.47 0.02');
  stream += centeredText('This certifies that', 13, 368, false, '0.32 0.36 0.48');
  stream += centeredText(cert.studentName, 26, 326, true, '0.31 0.27 0.85');
  stream += centeredText('has successfully completed all requirements of the', 13, 286, false, '0.32 0.36 0.48');
  stream += centeredText(cert.courseTitle, 18, 250, true, '0.07 0.09 0.19');
  stream += centeredText(
    `${cert.modulesCompleted} Modules  •  ${cert.xpEarned.toLocaleString('en')} XP  •  All Mandatory Activities & Finals Passed`,
    11,
    214,
    false,
    '0.22 0.26 0.36'
  );

  // Footer metadata
  stream += '0.22 0.26 0.36 rg\nBT\n/F2 10 Tf\n1 0 0 1 72 110 Tm\n';
  stream += `(${escapePdfText(`Issued: ${issuedDate}`)}) Tj\nET\n`;
  stream += '0.22 0.26 0.36 rg\nBT\n/F2 10 Tf\n1 0 0 1 72 92 Tm\n';
  stream += `(${escapePdfText(`Certificate ID: ${cert.certId}`)}) Tj\nET\n`;
  stream += '0.31 0.27 0.85 rg\nBT\n/F2 10 Tf\n1 0 0 1 480 110 Tm\n';
  stream += `(${escapePdfText(cert.verifiedByFirebase ? 'Firebase Server-Verified Record' : 'Local Browser Record')}) Tj\nET\n`;
  stream += '0.32 0.36 0.48 rg\nBT\n/F1 9 Tf\n1 0 0 1 480 92 Tm\n';
  stream += `(${escapePdfText('CareerPluse AI Academy • Heal Bharat Services LLP')}) Tj\nET\n`;

  return assemblePdfDocument([stream], '[0 0 792 612]');
}

export function downloadCourseCertificatePdf(cert: CourseCertificate): void {
  triggerPdfDownload(buildCourseCertificatePdfBlob(cert), `${cert.certId}-careerpluse-certificate.pdf`);
}
