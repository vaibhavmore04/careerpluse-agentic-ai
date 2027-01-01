import { enrichStudioLesson } from '@content/modules/enrichStudioLesson';
import type { Lesson } from '@content/schemas/curriculum';
import { CERTIFICATION, type CourseCertificate } from '@content/modules/certification';
import { certificateQr } from './certificateQr';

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

interface PdfImage { name: string; width: number; height: number; jpeg: Uint8Array }

interface PdfLink { url: string; y: number }
function assemblePdfDocument(
  pageStreams: string[],
  mediaBox = '[0 0 612 792]',
  images: PdfImage[] = [],
  pageLinks: PdfLink[][] = [],
): Blob {
  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const catalogId = addObj(''); // 1
  const pagesId = addObj(''); // 2
  const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); // 3
  const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); // 4

  const xObjects = images.map(({ name, width, height, jpeg }) => {
    const hex = Array.from(jpeg, byte => byte.toString(16).padStart(2, '0')).join('') + '>';
    const id = addObj(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter [/ASCIIHexDecode /DCTDecode] /Length ${hex.length} >>\nstream\n${hex}\nendstream`);
    return `/${name} ${id} 0 R`;
  }).join(' ');
  const pageIds: number[] = [];
  for (const [index, stream] of pageStreams.entries()) {
    const links = (pageLinks[index] ?? []).map(({ url, y }) => addObj(
      `<< /Type /Annot /Subtype /Link /Rect [48 ${y - 3} 564 ${y + 10}] /Border [0 0 0] /A << /S /URI /URI (${escapePdfText(url)}) >> >>`
    ));
    const annotations = links.length ? ` /Annots [${links.map(id => `${id} 0 R`).join(' ')}]` : '';
    const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}endstream`);
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox ${mediaBox} /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> /XObject << ${xObjects} >> >> /Contents ${contentId} 0 R${annotations} >>`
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

export function buildLessonStudyPdfBlob(storedLesson: Lesson): Blob {
  const lesson = enrichStudioLesson(storedLesson);
  const rawLines: Array<{ text: string; bold?: boolean; size?: number; url?: string }> = [
    { text: 'CareerPluse — Master Program in Agentic AI & Generative AI', bold: true, size: 13 },
    { text: `Module ${lesson.moduleId.slice(-2)} Study Notes • Lesson ${lesson.order}: ${lesson.title}`, bold: true, size: 11 },
    { text: `Estimated Time: ${lesson.estimatedMinutes} mins | Version: ${lesson.version}`, size: 9 },
    { text: ' ' },
    { text: '1. LESSON SUMMARY', bold: true, size: 11 },
    ...wrapLine(lesson.summary).map((l) => ({ text: l, size: 10 })),
    { text: ' ' },
    ...lesson.stages.learn.flatMap((block) => block.type === 'text'
      ? [
        ...(block.title ? [{ text: block.title, bold: true, size: 10 }] : []),
        ...block.markdown.split(/\n\s*\n/).flatMap(paragraph =>
          wrapLine(paragraph).map(text => ({ text, size: 10 }))
        ),
        { text: ' ' },
      ]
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
    ...(() => {
      const refs = [...lesson.stages.learn, ...lesson.stages.review]
        .flatMap((b) => (b.type === 'external_reference' ? b.items : []));
      if (refs.length === 0) return [];
      return [
        { text: ' ' },
        { text: '7. OFFICIAL REFERENCES', bold: true, size: 11 },
        ...refs.flatMap(({ title, org, url }) => [
          ...wrapLine(`- ${title} (${org})`).map(text => ({ text, size: 9 })),
          { text: url, size: url.length > 100 ? 7 : 8, url: /^https?:\/\//i.test(url) ? url : undefined },
        ]),
      ];
    })(),
  ];

  // Paginate lines (~46 lines per Letter page)
  const pages: Array<typeof rawLines> = [];
  const linesPerPage = 46;
  for (let i = 0; i < rawLines.length; i += linesPerPage) {
    pages.push(rawLines.slice(i, i + linesPerPage));
  }

  const pageStreams: string[] = [];
  const pageLinks: PdfLink[][] = [];
  for (const pageLines of pages) {
    const links: PdfLink[] = [];
    let stream = 'BT\n';
    let y = 745;
    for (const line of pageLines) {
      const font = line.bold ? '/F2' : '/F1';
      const size = line.size ?? 10;
      stream += `${font} ${size} Tf\n1 0 0 1 48 ${y} Tm\n(${escapePdfText(line.text)}) Tj\n`;
      if (line.url) links.push({ url: line.url, y });
      y -= size + 5;
    }
    stream += 'ET\n';
    pageStreams.push(stream);
    pageLinks.push(links);
  }

  return assemblePdfDocument(pageStreams, '[0 0 612 792]', [], pageLinks);
}

export function downloadLessonStudyPdf(lesson: Lesson): void {
  triggerPdfDownload(buildLessonStudyPdfBlob(lesson), `${lesson.id}-careerpluse-study-notes.pdf`);
}

export function buildCourseCertificatePdfBlob(cert: CourseCertificate, images: PdfImage[] = []): Blob {
  if (cert.status !== 'valid') throw new Error('A revoked certificate cannot be downloaded.');
  const date = new Date(cert.issuedAt).toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  const ink = '0.12 0.10 0.08';
  const gold = '0.47 0.32 0.12';
  const text = (value: string, x: number, y: number, size: number, bold = false, color = ink) =>
    `${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${escapePdfText(value)}) Tj ET\n`;
  const centered = (value: string, y: number, size: number, bold = false, color = ink) =>
    text(value, Math.max(48, (792 - value.length * size * .52) / 2), y, size, bold, color);
  const qr = certificateQr(cert.verificationUrl);
  const unit = 110 / qr.size;
  let stream = '0.99 0.97 0.92 rg 16 16 760 580 re f\n0.47 0.32 0.12 RG 2 w 24 24 744 564 re S .55 w 34 34 724 544 re S\n';
  if (images.some(image => image.name === 'Logo')) stream += 'q 82 0 0 52.6 355 506 cm /Logo Do Q\n';
  stream += centered(`${CERTIFICATION.brand} | ${CERTIFICATION.issuer}`, 487, 13, true, gold);
  stream += centered('CERTIFICATE OF COMPLETION', 427, 29, true);
  if (cert.issuerMode === 'emulator') stream += centered('EMULATOR TEST CREDENTIAL - NOT AN OFFICIAL AWARD', 405, 9, true, gold);
  stream += centered('Awarded to', 383, 13);
  stream += images.some(image => image.name === 'StudentName')
    ? 'q 620 0 0 45 86 326 cm /StudentName Do Q\n'
    : centered(cert.studentName, 337, Math.min(29, 1180 / cert.studentName.length), true, gold);
  stream += centered(cert.courseTitle, 290, 17, true);
  stream += centered(`${cert.modulesCompleted} modules   |   ${cert.lessonsCompleted} lessons   |   ${cert.labsCompleted} practical labs`, 255, 12);
  stream += centered(`${cert.bossBattlesPassed} Boss Battles   |   ${cert.xpEarned.toLocaleString('en-US')} XP`, 232, 12, true);
  stream += '0.47 0.32 0.12 RG 1 w 333 140 126 58 re S .5 w 338 145 116 48 re S\n';
  stream += centered('AI MASTER', 172, 15, true, gold) + centered('MASTERY SEAL', 154, 8, true, gold);
  stream += text(`Issued: ${date}`, 63, 142, 11, true);
  stream += text(cert.certId, 63, 122, 9);
  stream += '0.47 0.32 0.12 RG .6 w 64 82 m 246 82 l S 323 82 m 506 82 l S\n';
  stream += text('Authorized Signature', 64, 65, 10) + text('Program Director', 323, 65, 10);
  stream += '1 g 608 67 110 110 re f\n0 g\n';
  stream += qr.runs.map(({ x, y, width }) =>
    `${(608 + x * unit).toFixed(4)} ${(67 + (qr.size - y - 1) * unit).toFixed(4)} ${(width * unit).toFixed(4)} ${unit.toFixed(4)} re\n`).join('') + 'f\n';
  stream += text('Scan to verify', 632, 53, 9, true);
  return assemblePdfDocument([stream], '[0 0 792 612]', images);
}

export async function downloadCourseCertificatePdf(cert: CourseCertificate) {
  const response = await fetch(CERTIFICATION.logo);
  if (!response.ok) throw new Error('Could not load the certificate logo. Please retry.');
  const images: PdfImage[] = [{ name: 'Logo', width: 653, height: 419, jpeg: new Uint8Array(await response.arrayBuffer()) }];
  if (/[^\x20-\x7E]/.test(cert.studentName)) {
    // The built-in PDF fonts are ASCII. Rasterize only the name for Unicode support.
    const canvas = document.createElement('canvas');
    canvas.width = 1240;
    canvas.height = 90;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot render the certificate name.');
    context.fillStyle = '#fcf7eb';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#78521f';
    context.font = 'bold 58px Georgia, serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(cert.studentName, 620, 45, 1200);
    const jpeg = atob(canvas.toDataURL('image/jpeg', .95).split(',')[1]);
    images.push({ name: 'StudentName', width: 1240, height: 90, jpeg: Uint8Array.from(jpeg, char => char.charCodeAt(0)) });
  }
  triggerPdfDownload(buildCourseCertificatePdfBlob(cert, images), `${cert.certId}-careerpluse-certificate.pdf`);
}
