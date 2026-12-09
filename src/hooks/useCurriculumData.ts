import { useQuery } from '@tanstack/react-query';
import {
  fetchCourseManifest,
  fetchLabById,
  fetchLessonsForModule,
  fetchMediaCatalog,
  fetchQuizById,
  fetchVideoPackageById,
  getCourseManifest,
  getLabById,
  getLessonsForModule,
  getMediaCatalog,
  getQuizById,
  getVideoPackageById,
} from '@/services/contentService';

export function useCourseManifest() {
  return useQuery({
    queryKey: ['course-manifest', 'agentic-genai-master'],
    queryFn: fetchCourseManifest,
    initialData: { data: getCourseManifest(), source: 'local_fallback' as const },
  });
}

export function useModuleLessons(moduleId: string) {
  return useQuery({
    queryKey: ['module-lessons', moduleId],
    queryFn: () => fetchLessonsForModule(moduleId),
    initialData: { data: getLessonsForModule(moduleId), source: 'local_fallback' as const },
  });
}

export function useLabData(labId: string) {
  return useQuery({
    queryKey: ['lab', labId],
    queryFn: () => fetchLabById(labId),
    initialData: { data: getLabById(labId), source: 'local_fallback' as const },
  });
}

export function useQuizData(quizId: string) {
  return useQuery({
    queryKey: ['quiz', quizId],
    queryFn: () => fetchQuizById(quizId),
    initialData: { data: getQuizById(quizId), source: 'local_fallback' as const },
  });
}

export function useVideoPackageData(packageId?: string) {
  return useQuery({
    queryKey: ['video-package', packageId],
    queryFn: () => (packageId ? fetchVideoPackageById(packageId) : Promise.resolve(undefined)),
    enabled: Boolean(packageId),
    initialData: packageId ? getVideoPackageById(packageId) : undefined,
  });
}

export function useMediaCatalog() {
  return useQuery({
    queryKey: ['media-catalog', 'agentic-genai-master'],
    queryFn: fetchMediaCatalog,
    initialData: getMediaCatalog(),
  });
}
