import { z } from 'zod';
import { COURSE_MANIFEST } from '../manifest/courseManifest';
import { AVAILABLE_LABS, AVAILABLE_LESSONS } from './available';
import { COURSE_ID, COURSE_MODULE_COUNT, COURSE_XP } from './courseProgress';
import { FINAL_QUIZZES } from './finalAssessments';

export const CERTIFICATE_COLLECTION = 'certificate_verifications';
export const CERTIFICATE_ID_PATTERN = /^CP-AIM-(?:[A-F0-9]{32}|[A-F0-9]{10})$/;
export const CERTIFICATION = {
  courseId: COURSE_ID,
  courseTitle: COURSE_MANIFEST.title,
  issuer: 'Heal Bharat Services LLP',
  brand: 'CareerPluse',
  logo: '/media/careerpluse-brand.jpeg',
  achievement: 'AI Master',
  modulesCompleted: COURSE_MODULE_COUNT,
  lessonsCompleted: AVAILABLE_LESSONS.length,
  labsCompleted: Object.keys(AVAILABLE_LABS).length,
  bossBattlesPassed: Object.keys(FINAL_QUIZZES).length,
  xpEarned: COURSE_XP,
} as const;

export const CourseCertificateSchema = z.object({
  certId: z.string().regex(CERTIFICATE_ID_PATTERN),
  studentName: z.string().trim().min(1).max(120),
  courseId: z.literal(CERTIFICATION.courseId),
  courseTitle: z.literal(CERTIFICATION.courseTitle),
  achievement: z.literal(CERTIFICATION.achievement),
  modulesCompleted: z.literal(CERTIFICATION.modulesCompleted),
  lessonsCompleted: z.literal(CERTIFICATION.lessonsCompleted),
  labsCompleted: z.literal(CERTIFICATION.labsCompleted),
  bossBattlesPassed: z.literal(CERTIFICATION.bossBattlesPassed),
  xpEarned: z.literal(CERTIFICATION.xpEarned),
  issuedAt: z.string().datetime(),
  status: z.enum(['valid', 'revoked']),
  issuerMode: z.enum(['official', 'emulator']),
  verificationUrl: z.string().url().max(240).refine(value => /^https?:\/\//i.test(value)),
});

export type CourseCertificate = z.infer<typeof CourseCertificateSchema>;
